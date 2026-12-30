<?php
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
 * TinyMCE RecordRTC plugin custom Behat step definitions.
 *
 * @package    tiny_recordrtc
 * @category   test
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

use Behat\Mink\Exception\ExpectationException;

// NOTE: no MOODLE_INTERNAL test here, this file may be required by behat before including /config.php.
require_once(__DIR__ . '/../../../../tests/behat/editor_tiny_helpers.php');
require_once(__DIR__ . '/../../../../../../behat/behat_base.php');

/**
 * TinyMCE RecordRTC plugin custom Behat step definitions.
 *
 * @package    tiny_recordrtc
 * @category   test
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class behat_tiny_recordrtc extends behat_base {
    use editor_tiny_helpers;

    /**
     * Replace the camera and the recorder of the browser, so that the next recording has the content of a WebM file.
     *
     * The test then needs no camera, and does not depend on how the browser which runs it writes a recording.
     * This applies until the page is left.
     *
     * @Given the browser records the content of :filepath in TinyMCE
     * @param string $filepath The path of the WebM file, relative to the Moodle directory
     */
    public function the_browser_records_the_content_of(string $filepath): void {
        $this->require_javascript();

        $content = base64_encode(file_get_contents($this->normalise_fixture_filepath($filepath)));

        $this->execute_script(<<<EOF
            const content = Uint8Array.from(atob('{$content}'), (character) => character.charCodeAt(0));
            const mediaDevices = {
                getUserMedia: async() => {
                    const canvas = document.createElement('canvas');
                    canvas.getContext('2d').fillRect(0, 0, canvas.width, canvas.height);
                    return canvas.captureStream();
                },
            };

            // The browser only offers these when the site uses HTTPS or localhost.
            Object.defineProperty(window, 'isSecureContext', {value: true, configurable: true});
            Object.defineProperty(navigator, 'mediaDevices', {value: mediaDevices, configurable: true});

            // The file is much smaller than most recordings, so take as long to read it as a browser needs for a larger one.
            const readBlob = Blob.prototype.arrayBuffer;
            Blob.prototype.arrayBuffer = async function() {
                await new Promise((resolve) => setTimeout(resolve, 200));
                return readBlob.call(this);
            };

            window.MediaRecorder = class extends EventTarget {
                static isTypeSupported(type) {
                    return type.includes('webm');
                }

                state = 'inactive';
                mimeType = 'video/webm';

                // A browser sends the events later, so Behat has to wait for them.
                dispatchLater(...events) {
                    M.util.js_pending('behat_tiny_recordrtc');
                    setTimeout(() => {
                        events.forEach((event) => this.dispatchEvent(event));
                        M.util.js_complete('behat_tiny_recordrtc');
                    });
                }

                start() {
                    this.state = 'recording';
                    this.dispatchLater(new Event('start'));
                }

                stop() {
                    this.state = 'inactive';
                    const data = new Blob([content], {type: this.mimeType});
                    this.dispatchLater(Object.assign(new Event('dataavailable'), {data}), new Event('stop'));
                }
            };
        EOF);
    }

    /**
     * Check the length of the recording which is shown by the VideoJS player on the page.
     *
     * @Then the TinyMCE recording should be :seconds seconds long
     * @param int $seconds
     */
    public function the_recording_should_be_seconds_long(int $seconds): void {
        // The player only knows the duration some time after it has loaded the metadata.
        $this->spin(
            function () use ($seconds): bool {
                $duration = $this->evaluate_javascript_for_player('resolve(player.duration());');
                if ((int) round((float) $duration) !== $seconds) {
                    throw new ExpectationException(
                        "The recording is {$duration} seconds long, and not {$seconds} seconds",
                        $this->getSession(),
                    );
                }
                return true;
            },
        );
    }

    /**
     * Check that the file of the recording on the page has an index of the positions which can be seeked to.
     *
     * Without the index, players cannot seek to a part of the recording which they have not downloaded yet.
     *
     * @Then the TinyMCE recording should have a seek index
     */
    public function the_recording_should_have_a_seek_index(): void {
        // These are the identifiers of the Cues element, and of the CuePoint element which is the first one in it.
        $hasindex = $this->evaluate_javascript_for_player(<<<EOF
            fetch(player.currentSrc())
                .then((response) => response.arrayBuffer())
                .then((buffer) => {
                    const bytes = new Uint8Array(buffer);
                    return resolve(bytes.some((byte, position) => (
                        [0x1C, 0x53, 0xBB, 0x6B].every((value, index) => bytes[position + index] === value)
                        && bytes[position + 12] === 0xBB
                    )));
                })
                .catch(reject);
        EOF);
        if (!$hasindex) {
            throw new ExpectationException('The recording has no seek index', $this->getSession());
        }
    }

    /**
     * Resolve some JavaScript for the first VideoJS player on the page, once it has loaded the metadata of the media.
     *
     * @param string $code The code to evaluate. The player is available as `player`, and the code should call `resolve`.
     * @return mixed
     */
    protected function evaluate_javascript_for_player(string $code): mixed {
        $this->require_javascript();
        $this->wait_for_pending_js();

        return $this->evaluate_script(<<<EOF
            return new Promise((resolve, reject) => {
                require(['media_videojs/video-lazy'], (videojs) => {
                    const [player] = videojs.getAllPlayers();
                    if (!player) {
                        reject(new Error('There is no VideoJS player on the page'));
                        return;
                    }
                    const evaluate = () => {
                        {$code}
                    };
                    if (player.readyState() > 0) {
                        evaluate();
                    } else {
                        player.one('loadedmetadata', evaluate);
                    }
                }, reject);
            });
        EOF);
    }
}
