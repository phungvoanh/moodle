// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

/**
 * Finalise WebM recordings which the browser wrote as a live stream.
 *
 * Firefox streams the output of the MediaRecorder API and never returns to complete it. The duration is left at zero, the size of
 * the segment and of its clusters is left as unknown, and there is no index of the positions which can be seeked to. Players can
 * then neither show the length of the recording, nor seek within it.
 *
 * The missing metadata is added here. The recorded audio and video are not modified.
 *
 * @module     tiny_recordrtc/finalise_webm
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 * @see        {@link https://www.rfc-editor.org/rfc/rfc8794} for the structure of EBML, on which WebM is based.
 * @see        {@link https://www.rfc-editor.org/rfc/rfc9559} for the elements used by WebM.
 */

import Log from 'core/log';

/** @type {Object<string, number>} The identifiers of the elements which are read or written. */
const ids = {
    segment: 0x18538067,
    seekHead: 0x114D9B74,
    seek: 0x4DBB,
    seekId: 0x53AB,
    seekPosition: 0x53AC,
    info: 0x1549A966,
    duration: 0x4489,
    tracks: 0x1654AE6B,
    trackEntry: 0xAE,
    trackNumber: 0xD7,
    trackType: 0x83,
    cluster: 0x1F43B675,
    timestamp: 0xE7,
    simpleBlock: 0xA3,
    cues: 0x1C53BB6B,
    cuePoint: 0xBB,
    cueTime: 0xB3,
    cueTrackPositions: 0xB7,
    cueTrack: 0xF7,
    cueClusterPosition: 0xF1,
};

/** @type {number} The value of the track type element for a video track. */
const videoTrackType = 1;

/** @type {number} The number of bytes used for every size and position which is written. */
const fieldLength = 8;

/**
 * Read an unsigned integer.
 *
 * @param {Uint8Array} bytes
 * @param {number} position
 * @param {number} length
 * @returns {number}
 */
const readUint = (bytes, position, length) => bytes
    .subarray(position, position + length)
    .reduce((value, byte) => value * 256 + byte, 0);

/**
 * Get the bytes of an unsigned integer.
 *
 * @param {number} value
 * @param {number} minLength Pad the result to at least this many bytes
 * @returns {number[]}
 */
const uintToBytes = (value, minLength = 1) => {
    const bytes = [];
    while (value > 0 || bytes.length < minLength) {
        bytes.unshift(value % 256);
        value = Math.floor(value / 256);
    }
    return bytes;
};

/**
 * Get the bytes of an element size, which always take up the full field length.
 *
 * @param {number} size
 * @returns {number[]}
 */
const sizeToBytes = (size) => {
    const bytes = uintToBytes(size, fieldLength);
    // The position of the first bit which is set gives the length of the field.
    bytes[0] = 0x01;
    return bytes;
};

/**
 * Create an element.
 *
 * @param {number} id
 * @param {number[]} content
 * @returns {number[]}
 */
const createElement = (id, content) => [...uintToBytes(id), ...sizeToBytes(content.length), ...content];

/**
 * Get the length of the variable length integer at a position.
 *
 * @param {Uint8Array} bytes
 * @param {number} position
 * @returns {number}
 */
const getVintLength = (bytes, position) => {
    if (!bytes[position]) {
        throw new Error(`Unexpected data at position ${position}`);
    }
    return Math.clz32(bytes[position]) - 23;
};

/**
 * Read the value of the variable length integer at a position.
 *
 * @param {Uint8Array} bytes
 * @param {number} position
 * @param {number} length
 * @returns {number}
 */
const readVint = (bytes, position, length) => {
    // The first bit which is set gives the length and is not part of the value.
    const firstByte = bytes[position] % 2 ** (8 - length);
    return firstByte * 256 ** (length - 1) + readUint(bytes, position + 1, length - 1);
};

/**
 * Read the header of the element at a position.
 *
 * @param {Uint8Array} bytes
 * @param {number} start
 * @returns {{id: number, start: number, sizeStart: number, contentStart: number, end: number|null}} The end is null if the size of
 *     the element is unknown.
 */
const readElement = (bytes, start) => {
    const sizeStart = start + getVintLength(bytes, start);
    const sizeLength = getVintLength(bytes, sizeStart);
    const contentStart = sizeStart + sizeLength;

    // An unknown size is written with every bit of the value set.
    const isUnknown = bytes[sizeStart] === 2 ** (9 - sizeLength) - 1
        && bytes.subarray(sizeStart + 1, contentStart).every((byte) => byte === 0xFF);

    const end = isUnknown ? null : contentStart + readVint(bytes, sizeStart, sizeLength);
    if (contentStart > bytes.length || end > bytes.length) {
        throw new Error(`The element at position ${start} is incomplete`);
    }

    return {id: readUint(bytes, start, sizeStart - start), start, sizeStart, contentStart, end};
};

/**
 * Read all elements directly within an element whose size is known.
 *
 * @param {Uint8Array} bytes
 * @param {Object} parent
 * @returns {Object[]}
 */
const readChildren = (bytes, parent) => {
    const children = [];
    for (let position = parent.contentStart; position < parent.end;) {
        const child = readElement(bytes, position);
        if (child.end === null) {
            throw new Error(`The element at position ${position} has no size`);
        }
        children.push(child);
        position = child.end;
    }
    return children;
};

/**
 * Get the track which can be seeked in. This is the video track, or the only track of an audio recording.
 *
 * @param {Uint8Array} bytes
 * @param {Object} tracks
 * @returns {{number: number, isVideo: boolean}}
 */
const getSeekTrack = (bytes, tracks) => {
    const entries = readChildren(bytes, tracks)
        .filter(({id}) => id === ids.trackEntry)
        .map((entry) => {
            const children = readChildren(bytes, entry);
            const getValue = (id) => {
                const child = children.find((element) => element.id === id);
                return child && readUint(bytes, child.contentStart, child.end - child.contentStart);
            };
            return {number: getValue(ids.trackNumber), isVideo: getValue(ids.trackType) === videoTrackType};
        });

    const track = entries.find(({isVideo}) => isVideo) ?? entries[0];
    if (!track?.number) {
        throw new Error('There is no track');
    }
    return track;
};

/**
 * Read the header of a block of audio or video.
 *
 * @param {Uint8Array} bytes
 * @param {Object} block
 * @returns {{track: number, offset: number, isKeyframe: boolean}} The offset is relative to the timestamp of the cluster.
 */
const readBlock = (bytes, block) => {
    const trackLength = getVintLength(bytes, block.contentStart);
    const position = block.contentStart + trackLength;
    const offset = readUint(bytes, position, 2);
    return {
        track: readVint(bytes, block.contentStart, trackLength),
        // This is a signed 16 bit integer.
        offset: offset < 0x8000 ? offset : offset - 0x10000,
        isKeyframe: bytes[position + 2] >= 0x80,
    };
};

/**
 * Read the structure of the segment.
 *
 * @param {Uint8Array} bytes
 * @param {Object} segment
 * @returns {{header: Object<number, Object>, clusters: Object[], track: Object|null, duration: number}} The elements before the
 *     first cluster by their identifier, the clusters, the track which can be seeked in, and the time of the last block.
 */
const readSegment = (bytes, segment) => {
    const header = {};
    const clusters = [];
    let cluster = null;
    let track = null;
    let duration = 0;

    for (let position = segment.contentStart; position < bytes.length;) {
        const element = readElement(bytes, position);

        if (element.id === ids.cluster) {
            // A cluster of unknown size ends where the next one starts, so continue with its content.
            track = track ?? getSeekTrack(bytes, header[ids.tracks]);
            cluster = {...element, end: bytes.length, timestamp: 0, seekTime: null};
            if (clusters.length) {
                clusters[clusters.length - 1].end = position;
            }
            clusters.push(cluster);
            position = element.contentStart;
            continue;
        }

        if (element.end === null) {
            throw new Error(`The element at position ${position} has no size`);
        }

        if (!cluster) {
            header[element.id] = element;
        } else if (element.id === ids.timestamp) {
            cluster.timestamp = readUint(bytes, element.contentStart, element.end - element.contentStart);
        } else if (element.id === ids.simpleBlock) {
            const block = readBlock(bytes, element);
            const time = cluster.timestamp + block.offset;
            duration = Math.max(duration, time);
            // Video can only be decoded from a keyframe onwards, while audio can be from any block.
            if (cluster.seekTime === null && block.track === track.number && (block.isKeyframe || !track.isVideo)) {
                cluster.seekTime = time;
            }
        } else {
            throw new Error(`Unexpected element at position ${position}`);
        }
        position = element.end;
    }

    return {header, clusters, track, duration};
};

/**
 * Create the element which lists the position of the main elements, so that players can find the index at the end of the file.
 *
 * @param {Object<number, number>} positions The position of each element, relative to the content of the segment
 * @returns {number[]}
 */
const createSeekHead = (positions) => {
    const entries = Object.entries(positions).flatMap(([id, position]) => createElement(ids.seek, [
        ...createElement(ids.seekId, uintToBytes(Number(id))),
        ...createElement(ids.seekPosition, uintToBytes(position, fieldLength)),
    ]));
    return createElement(ids.seekHead, entries);
};

/**
 * Create the index of the positions which can be seeked to.
 *
 * @param {Object[]} clusters
 * @param {number} trackNumber
 * @param {function(number): number} getPosition Get the final position of an element from its original position
 * @returns {number[]}
 */
const createCues = (clusters, trackNumber, getPosition) => createElement(ids.cues, clusters
    .filter(({seekTime}) => seekTime !== null)
    .flatMap(({start, seekTime}) => createElement(ids.cuePoint, [
        ...createElement(ids.cueTime, uintToBytes(seekTime)),
        ...createElement(ids.cueTrackPositions, [
            ...createElement(ids.cueTrack, uintToBytes(trackNumber)),
            ...createElement(ids.cueClusterPosition, uintToBytes(getPosition(start))),
        ]),
    ])));

/**
 * Add the missing metadata to the content of a WebM file.
 *
 * @param {Uint8Array} bytes The content of the file. This is modified.
 * @returns {Uint8Array[]|null} The parts of the finalised file, or null if the file is already final.
 */
const finaliseBytes = (bytes) => {
    const segment = readElement(bytes, readElement(bytes, 0).end);
    if (segment.id !== ids.segment) {
        throw new Error('There is no segment');
    }
    if (segment.end !== null) {
        // The size is only known once the browser has finalised the file itself.
        return null;
    }

    const {header, clusters, track, duration} = readSegment(bytes, segment);
    const {[ids.seekHead]: seekHead, [ids.info]: info, [ids.tracks]: tracks} = header;
    const durationElement = info && readChildren(bytes, info).find(({id}) => id === ids.duration);
    if (!seekHead || !durationElement || !duration) {
        throw new Error('The metadata to complete is missing');
    }
    if ([segment, ...clusters].some(({sizeStart, contentStart}) => contentStart - sizeStart !== fieldLength)) {
        throw new Error('There is no space for the missing sizes');
    }

    // The content of the segment moves by the length which is added to the seek head. That length does not depend on the positions.
    const getSeekHead = (getPosition) => createSeekHead({
        [ids.info]: getPosition(info.start),
        [ids.tracks]: getPosition(tracks.start),
        [ids.cues]: getPosition(bytes.length),
    });
    const addedLength = getSeekHead(() => 0).length - (seekHead.end - seekHead.start);
    const getPosition = (position) => position + addedLength - segment.contentStart;
    const newSeekHead = getSeekHead(getPosition);
    const cues = createCues(clusters, track.number, getPosition);

    // Fill in the values for which the browser left space.
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    if (durationElement.end - durationElement.contentStart === 8) {
        view.setFloat64(durationElement.contentStart, duration);
    } else {
        view.setFloat32(durationElement.contentStart, duration);
    }
    clusters.forEach(({sizeStart, contentStart, end}) => bytes.set(sizeToBytes(end - contentStart), sizeStart));
    bytes.set(sizeToBytes(getPosition(bytes.length) + cues.length), segment.sizeStart);

    return [
        bytes.subarray(0, seekHead.start),
        new Uint8Array(newSeekHead),
        bytes.subarray(seekHead.end),
        new Uint8Array(cues),
    ];
};

/**
 * Add the missing duration and seek index to a WebM recording.
 *
 * Any other recording is returned as it is. This includes a recording which cannot be understood, because a recording without
 * metadata is still of more use than no recording.
 *
 * The whole recording is read into memory, because the index can only be written once every cluster has been found. This happens
 * once per recording, and only the headers of the elements are parsed.
 *
 * @param {Blob} recording
 * @returns {Promise<Blob>}
 */
export const finaliseWebm = async(recording) => {
    if (!/^(audio|video)\/webm\b/.test(recording.type)) {
        return recording;
    }

    try {
        const parts = finaliseBytes(new Uint8Array(await recording.arrayBuffer()));
        return parts ? new Blob(parts, {type: recording.type}) : recording;
    } catch (error) {
        Log.warn(`The metadata of the recording could not be completed: ${error.message}`, 'tiny_recordrtc/finalise_webm');
        return recording;
    }
};
