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
 * A single discussion in the forum discussion list.
 *
 * @module     mod_forum/discussionlist/components/DiscussionCard
 * @copyright  2026 Muhammad Arnaldo <muhammad.arnaldo@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {useEffect, useId, useState} from 'react';
import {Avatar} from '@moodlehq/design-system';
import type {DiscussionSummary} from '../types';
import config from '@moodle/lms/core/config';
import Pending from '@moodle/lms/core/pending';
import String from '@moodle/lms/core/String';
import {Card} from '@moodle/lms/mod_forum/local/mds/Card';
import DiscussionBadges, {formatDate, isTimedHidden} from '@moodle/lms/mod_forum/discussionlist/components/DiscussionBadges';
import DiscussionUnread from '@moodle/lms/mod_forum/discussionlist/components/DiscussionUnread';

export type DiscussionCardProps = {
    /** The discussion summary from the discussion list route. */
    summary: DiscussionSummary;
    /** Whether the user tracks read posts in this forum: forum.userstate.tracked === 1. */
    tracked: boolean;
};

/**
 * Get the language of the page, or undefined to let the browser choose.
 *
 * @returns A language tag.
 */
const pageLang = (): string | undefined => document.documentElement.lang === '' ? undefined : document.documentElement.lang;

/**
 * Format a date in the browser, for visitors who are not logged in, as the date web service needs a login.
 *
 * English is shown day first, as "2 Sep 2026", to match the design and the English language pack.
 *
 * @param timestamp The date to format, in seconds.
 * @returns The formatted date.
 */
const formatInBrowser = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    const lang = pageLang();
    const baseOptions: Intl.DateTimeFormatOptions = {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    };
    let options: Intl.DateTimeFormatOptions = {...baseOptions, timeZone: config.usertimezone};
    try {
        // Legacy Moodle timezone strings (e.g. "UTC+1") are not valid IANA time zones for Intl.
        void new Intl.DateTimeFormat('en-US', options);
    } catch {
        options = baseOptions;
    }

    if (lang === undefined || lang.toLowerCase().startsWith('en')) {
        const parts = new Intl.DateTimeFormat('en-US', options).formatToParts(date);
        const part = (type: string): string => parts.find(item => item.type === type)?.value ?? '';
        return `${part('day')} ${part('month')} ${part('year')}`;
    }

    return new Intl.DateTimeFormat(lang, options).format(date);
};

/**
 * Format a date in the user's language, calendar and timezone.
 *
 * @param timestamp The date to format, in seconds.
 * @returns The formatted date, or an empty string until the server has formatted it.
 */
const useUserDate = (timestamp: number): string => {
    // The user id is 0 only when nobody is logged in: the guest user has an id.
    const loggedIn = config.userId !== 0;
    const [date, setDate] = useState<{timestamp: number; text: string} | null>(null);

    useEffect(() => {
        if (!loggedIn) {
            return undefined;
        }

        let cancelled = false;
        const pending = new Pending('mod_forum/discussionlist/components/DiscussionCard:date');
        void formatDate(timestamp, 'strftimedatemonthabbr')
            .then(text => {
                if (!cancelled) {
                    setDate({timestamp, text});
                }

                return undefined;
            })
            // The formatter has already reported the error.
            .catch(() => undefined)
            .finally(() => {
                pending.resolve();
            });

        return () => {
            cancelled = true;
        };
    }, [loggedIn, timestamp]);

    if (!loggedIn) {
        return formatInBrowser(timestamp);
    }

    return date?.timestamp === timestamp ? date.text : '';
};

/**
 * Render a discussion as an article labelled by its title link.
 *
 * The title link names the article (stretched across the card), while the author name and reply
 * count are plain text. The unread count is a separate link, so each control of the card stays
 * reachable by keyboard on its own.
 *
 * A timed discussion that students cannot see now is dimmed.
 *
 * @param props What the card shows.
 * @param props.summary One item of the summaries returned by the discussion list route.
 * @param props.tracked Whether the user tracks read posts in this forum.
 * @returns An article holding the card, named by the title link.
 */
export default function DiscussionCard({summary, tracked}: DiscussionCardProps) {
    const titleId = useId();
    const {discussion, firstpostauthor} = summary;
    const createdAt = discussion.times.created ?? discussion.times.start;
    const created = useUserDate(createdAt);
    const formattedReplies = new Intl.NumberFormat(pageLang()).format(summary.replies);
    const classes = ['mod_forum-discussioncard'];
    if (isTimedHidden(discussion)) {
        classes.push('mod_forum-discussioncard-timedhidden');
    }

    // The article wraps the card, so the semantics stay here when the MDS Card replaces the local one.
    return (
        <article className={classes.join(' ')} aria-labelledby={titleId}>
            <Card>
                <DiscussionBadges discussion={discussion} />
                <h2 className='mod_forum-discussioncard-title'>
                    {/* The name comes from format_string() and is already escaped HTML. */}
                    <a
                        id={titleId}
                        className='stretched-link'
                        href={discussion.urls.view}
                        dangerouslySetInnerHTML={{__html: discussion.name}}
                    />
                </h2>
                <div className='mod_forum-discussioncard-author'>
                    <Avatar
                        size='sm'
                        alt=''
                        imageSrc={firstpostauthor.urls.profileimage ?? undefined}
                        initials={firstpostauthor.initials ?? undefined}
                    />
                    <span className='visually-hidden'><String identifier='startedby' component='mod_forum' /></span>
                    <span>{firstpostauthor.fullname}</span>
                    <span aria-hidden='true'>-</span>
                    <time dateTime={new Date(createdAt * 1000).toISOString()}>{created}</time>
                </div>
                <div className='mod_forum-discussioncard-footer'>
                    <span>
                        <String
                            identifier={summary.replies === 1 ? 'replycountone' : 'replycountmany'}
                            component='mod_forum'
                            params={formattedReplies}
                        />
                    </span>
                    <DiscussionUnread
                        unread={summary.unread}
                        tracked={tracked}
                        href={discussion.urls.viewfirstunread ?? discussion.urls.view}
                    />
                </div>
            </Card>
        </article>
    );
}
