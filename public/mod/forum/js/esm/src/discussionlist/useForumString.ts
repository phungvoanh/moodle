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
 * Load a mod_forum language string for the discussion list states.
 *
 * view.php preloads the strings of the states, so they are available even when the network is down.
 * A string that still cannot be loaded stays empty instead of breaking the list.
 *
 * @module     mod_forum/discussionlist/useForumString
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import {getString} from '@moodle/lms/core/stringUtils';

/**
 * Load a mod_forum string.
 *
 * @param identifier The string identifier, or undefined to load nothing.
 * @returns The string, or an empty string while it loads and when it cannot be loaded.
 */
export const useForumString = (identifier: string | undefined): string => {
    const [loaded, setLoaded] = useState<{identifier: string; text: string} | null>(null);

    useEffect(() => {
        if (identifier === undefined) {
            return undefined;
        }

        let cancelled = false;
        const load = async () => {
            try {
                const text = await getString(identifier, 'mod_forum');
                if (!cancelled) {
                    setLoaded({identifier, text});
                }
            } catch {
                // The string stays empty: there is no text to show without it.
            }
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [identifier]);

    // The string of an earlier identifier stays until the new one resolves, so check they match.
    return loaded !== null && loaded.identifier === identifier ? loaded.text : '';
};
