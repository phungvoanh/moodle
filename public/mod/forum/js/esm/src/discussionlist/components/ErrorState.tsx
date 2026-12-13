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
 * Error state of the forum discussion list.
 *
 * Follows the error state design: a danger alert telling the user the discussions could not be loaded.
 *
 * @module     mod_forum/discussionlist/components/ErrorState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import {Alert} from '@moodlehq/design-system';
import {getString} from '@moodle/lms/core/stringUtils';

export type ErrorStateProps = {
    /** Optional custom error message overriding the default string. */
    message?: string;
};

/**
 * Render the discussion list error state.
 *
 * @param props Component props.
 * @returns The error state element.
 */
export default function ErrorState({message}: ErrorStateProps) {
    const [defaultMessage, setDefaultMessage] = useState('');

    useEffect(() => {
        let cancelled = false;
        if (message === undefined) {
            void getString('discussionsloaderror', 'mod_forum').then(text => {
                if (!cancelled) {
                    setDefaultMessage(text);
                }
            });
        }

        return () => {
            cancelled = true;
        };
    }, [message]);

    const text = message ?? defaultMessage;
    if (text === '') {
        return null;
    }

    return (
        <div className='mod_forum-discussionlist-error'>
            <Alert type='danger' message={text} isDismissible={false} />
        </div>
    );
}
