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
 * Grey, pulsing placeholder bar shared by the loading placeholders of the discussion list.
 *
 * Every bar shares this markup; its size comes from the given class.
 *
 * @module     mod_forum/discussionlist/components/SkeletonBar
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

export type SkeletonBarProps = {
    /** The class name that sets the size of the bar. */
    className: string;
};

/**
 * Render one placeholder bar.
 *
 * @param props Component props.
 * @returns A grey, pulsing block.
 */
// TODO MDL-89193: Replace with the shared loading skeleton when it is available.
export default function SkeletonBar({className}: SkeletonBarProps) {
    return <div className={`mod_forum-skeleton-bar ${className} bg-pulse-grey`} />;
}
