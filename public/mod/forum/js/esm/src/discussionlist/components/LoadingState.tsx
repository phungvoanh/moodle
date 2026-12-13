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
 * Loading state placeholder for the forum discussion list.
 *
 * Follows the loading state design: a bordered list holding a header row of placeholder bars, then the discussion card skeletons.
 * This component announces the loading; the skeletons themselves are hidden from assistive technology.
 *
 * @module     mod_forum/discussionlist/components/LoadingState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useState} from 'react';
import DiscussionCardSkeleton from '@moodle/lms/mod_forum/discussionlist/components/DiscussionCardSkeleton';
import SkeletonBar from '@moodle/lms/mod_forum/discussionlist/components/SkeletonBar';
import {useForumString} from '@moodle/lms/mod_forum/discussionlist/useForumString';

const DEFAULT_ROW_COUNT = 3;
/** Wait before showing the skeleton so quick loads do not flash. */
const DEFAULT_DELAY_MS = 300;

export type LoadingStateProps = {
    /** Number of placeholder rows to render. */
    count?: number;
    /** Milliseconds to wait before showing the placeholder. Use 0 to show it immediately. */
    delay?: number;
};

/**
 * Render the discussion list loading state placeholder.
 *
 * @param props Component props.
 * @returns The loading state element.
 */
export default function LoadingState({count = DEFAULT_ROW_COUNT, delay = DEFAULT_DELAY_MS}: LoadingStateProps) {
    const [isVisible, setIsVisible] = useState(delay <= 0);
    const loadingText = useForumString('loadingdiscussions');

    useEffect(() => {
        if (delay <= 0) {
            setIsVisible(true);
            return undefined;
        }

        setIsVisible(false);
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, delay);
        return () => {
            clearTimeout(timer);
        };
    }, [delay]);

    // The status region stays mounted: screen readers announce text added to it, not a region inserted with its text.
    return (
        <div className={isVisible ? 'mod_forum-discussionlist-loading' : undefined} role='status'>
            {isVisible && (
                <>
                    <span className='visually-hidden'>{loadingText}</span>
                    <div className='mod_forum-discussionlist-loading-header' aria-hidden='true'>
                        <SkeletonBar className='mod_forum-discussionlist-loading-header-main' />
                        <SkeletonBar className='mod_forum-discussionlist-loading-header-column' />
                        <SkeletonBar className='mod_forum-discussionlist-loading-header-column' />
                    </div>
                    {Array.from({length: count}, (_, index) => (
                        <DiscussionCardSkeleton key={index} />
                    ))}
                </>
            )}
        </div>
    );
}
