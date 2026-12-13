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
 * Empty state of the forum discussion list.
 *
 * Follows the empty state design: an info alert telling the user the forum has no discussions yet, in the words of
 * the forum type.
 *
 * @module     mod_forum/discussionlist/components/EmptyState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import StateAlert from '@moodle/lms/mod_forum/discussionlist/components/StateAlert';

/** The strings of the forum types that do not use the default one, as in the legacy discussion list. */
const TYPE_STRINGS: Partial<Record<string, string>> = {
    news: 'nonews',
    qanda: 'noquestions',
};

export type EmptyStateProps = {
    /** The forum type, such as general, eachuser, qanda or news. */
    type?: string;
    /** Optional custom message overriding the string of the forum type. */
    message?: string;
};

/**
 * Render the discussion list empty state.
 *
 * @param props Component props.
 * @returns The empty state element.
 */
export default function EmptyState({type = 'general', message}: EmptyStateProps) {
    return (
        <StateAlert
            type='info'
            identifier={TYPE_STRINGS[type] ?? 'nodiscussions'}
            message={message}
            className='mod_forum-discussionlist-empty'
        />
    );
}
