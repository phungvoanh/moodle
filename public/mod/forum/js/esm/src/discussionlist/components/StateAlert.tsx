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
 * Alert shared by the empty and error states of the forum discussion list.
 *
 * It shows a given message, or else a mod_forum string, and cannot be dismissed.
 *
 * @module     mod_forum/discussionlist/components/StateAlert
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {Alert} from '@moodlehq/design-system';
import {useForumString} from '@moodle/lms/mod_forum/discussionlist/useForumString';

export type StateAlertProps = {
    /** The alert type. */
    type: 'info' | 'danger';
    /** The mod_forum string to show when there is no custom message. */
    identifier: string;
    /** Optional custom message overriding the string. */
    message?: string;
    /** The class name of the alert. */
    className: string;
};

/**
 * Render the alert of a state.
 *
 * @param props Component props.
 * @returns The alert, or null while there is no text to show.
 */
export default function StateAlert({type, identifier, message, className}: StateAlertProps) {
    const defaultMessage = useForumString(message === undefined ? identifier : undefined);
    const text = message ?? defaultMessage;
    if (text === '') {
        return null;
    }

    return <Alert type={type} message={text} isDismissible={false} className={className} />;
}
