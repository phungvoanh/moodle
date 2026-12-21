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
 * Jest tests for the DiscussionCard component.
 *
 * @module     mod_forum/tests/discussionlist/components/DiscussionCard
 * @copyright  2026 Muhammad Arnaldo <muhammad.arnaldo@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import DiscussionCard from '../../../src/discussionlist/components/DiscussionCard';
import type {DiscussionAuthor, DiscussionSummary, SummaryDiscussion} from '../../../src/discussionlist/types';

// @moodlehq/design-system is ESM only, so Jest cannot resolve it from a CommonJS test bundle.
// Stand Avatar, Badge and Tag in with the markup they render.
jest.mock('@moodlehq/design-system', () => ({
    Avatar: (props: {initials?: string; imageSrc?: string; alt?: string}) => (
        <span data-testid='avatar' data-initials={props.initials} data-src={props.imageSrc} data-alt={props.alt} />
    ),
    Badge: ({label, variant}: {label: string; variant: string}) => (
        <span data-testid='ds-badge' data-variant={variant}>{label}</span>
    ),
    Tag: ({content, type, ...props}: {content: string; type: string; href: string}) => <a {...props}>{content}</a>,
}), {virtual: true});

const CREATED = Date.UTC(2026, 8, 2, 12, 0) / 1000;

/**
 * Build an author.
 *
 * @param overrides The fields to change.
 * @returns The author.
 */
const makeAuthor = (overrides: Partial<DiscussionAuthor> = {}): DiscussionAuthor => ({
    id: 10,
    fullname: 'Grace Adeyemi',
    initials: 'GA',
    isdeleted: false,
    groups: [],
    urls: {profile: 'https://example.test/user/view.php?id=10', profileimage: 'https://example.test/pix/grace.png'},
    ...overrides,
});

/**
 * Build a summary with only the fields the card reads.
 *
 * @param name The discussion name, as escaped HTML from the server.
 * @param discussion Discussion fields to change.
 * @param overrides Summary fields to change.
 * @returns The summary.
 */
const makeSummary = (
    name: string,
    discussion: Partial<SummaryDiscussion> = {},
    overrides: Partial<DiscussionSummary> = {},
): DiscussionSummary => ({
    id: 5,
    replies: 3,
    unread: 0,
    latestpostid: 9,
    discussion: {
        id: 5,
        name,
        pinned: false,
        locked: false,
        timed: {istimed: false, visible: true},
        times: {modified: CREATED + 86400, start: 0, end: 0, locked: 0, created: CREATED},
        urls: {
            view: 'https://example.test/mod/forum/discuss.php?d=5',
            viewlatest: 'https://example.test/mod/forum/discuss.php?d=5#p9',
            viewfirstunread: 'https://example.test/mod/forum/discuss.php?d=5#unread',
        },
        ...discussion,
    },
    firstpostauthor: makeAuthor(),
    latestpostauthor: makeAuthor({id: 11, fullname: 'Grace Hopper'}),
    ...overrides,
}) as DiscussionSummary;

const timedHidden = {
    timed: {istimed: true, visible: false},
    times: {modified: 0, start: 0, end: 1, locked: 0},
};

/**
 * Render a card and wait for its strings.
 *
 * @param summary The summary to render.
 * @param tracked Whether the user tracks read posts in this forum.
 * @returns The render result.
 */
const renderCard = async(summary: DiscussionSummary, tracked = false) => {
    let result!: ReturnType<typeof render>;
    await act(async() => {
        result = render(<DiscussionCard summary={summary} tracked={tracked} />);
    });
    return result;
};

describe('DiscussionCard', () => {
    let userDateGet: jest.Mock;

    beforeEach(() => {
        const mock = (globalThis as any).mockString;
        mock('startedby', 'mod_forum', 'Started by');
        mock('replycountone', 'mod_forum', '1 reply');
        mock('replycountmany', 'mod_forum', '1,247 replies');
        mock('discussionpinned', 'mod_forum', 'Pinned');
        mock('locked', 'mod_forum', 'Locked');
        mock('strftimedateshort', 'langconfig', '%d %B');
        mock('timedhiddensince', 'mod_forum', 'Hidden since 1 January');
        mock('timedhiddenuntil', 'mod_forum', 'Hidden until 1 January');
        mock('unreadcount', 'mod_forum', '38 unread');
        mock('unreadpostsnumber', 'mod_forum', '38 unread posts');
        mock('strftimedatemonthabbr', 'langconfig', '%d %b %Y');
        userDateGet = jest.fn(async(requests: Array<{format: string}>) =>
            requests.map(({format}) => format === '%d %b %Y' ? '2 Sep 2026' : '1 January'));
        (globalThis as any).mockAmdModule('core/user_date', {get: userDateGet});
    });

    it('renders an article named by its stretched title link', async() => {
        await renderCard(makeSummary('Exam format'));

        const article = screen.getByRole('article', {name: 'Exam format'});
        expect(article).toHaveClass('mod_forum-discussioncard');

        const link = screen.getByRole('link', {name: 'Exam format'});
        expect(article).toContainElement(link);
        expect(link).toHaveClass('stretched-link');
        expect(link).toHaveAttribute('href', 'https://example.test/mod/forum/discuss.php?d=5');
        expect(article).toHaveAttribute('aria-labelledby', link.id);
    });

    it('puts the title link in a heading', async() => {
        await renderCard(makeSummary('Exam format'));

        const heading = screen.getByRole('heading', {level: 2, name: 'Exam format'});
        expect(heading).toContainElement(screen.getByRole('link', {name: 'Exam format'}));
    });

    it('does not escape the already escaped name a second time', async() => {
        await renderCard(makeSummary('Q&amp;A session'));

        expect(screen.getByRole('article', {name: 'Q&A session'})).toBeInTheDocument();
        expect(screen.getByRole('link')).toHaveTextContent(/^Q&A session$/);
    });

    it('renders the starter avatar and name as plain text', async() => {
        await renderCard(makeSummary('Exam format'));

        const avatar = screen.getByTestId('avatar');
        expect(avatar).toHaveAttribute('data-initials', 'GA');
        expect(avatar).toHaveAttribute('data-src', 'https://example.test/pix/grace.png');
        expect(avatar).toHaveAttribute('data-alt', '');
        expect(screen.getByText('Grace Adeyemi')).toBeInTheDocument();
        expect(screen.queryByRole('link', {name: 'Grace Adeyemi'})).not.toBeInTheDocument();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('names the starter for assistive technology', async() => {
        const {container} = await renderCard(makeSummary('Exam format'));

        expect(container.querySelector('.mod_forum-discussioncard-author .visually-hidden')).toHaveTextContent('Started by');
    });

    it('shows the created date as formatted by the server', async() => {
        const {container} = await renderCard(makeSummary('Exam format'));

        await screen.findByText('2 Sep 2026');
        const times = container.querySelectorAll('time');
        expect(times).toHaveLength(1);
        expect(times[0]).toHaveAttribute('datetime', new Date(CREATED * 1000).toISOString());
        expect(userDateGet).toHaveBeenCalledWith([{timestamp: CREATED, format: '%d %b %Y'}]);
    });

    // The date web service needs a login, but the site home forum can be listed without one.
    it('formats the date in the browser, in the user timezone, when not logged in', async() => {
        (globalThis as any).M.cfg.userId = 0;
        // 14 hours ahead of UTC, so the created time falls on the next day there.
        (globalThis as any).M.cfg.usertimezone = 'Pacific/Kiritimati';

        const {container} = await renderCard(makeSummary('Exam format'));

        expect(container.querySelector('time')?.textContent).toBe('3 Sep 2026');
        expect(userDateGet).not.toHaveBeenCalled();
    });

    it('falls back to the browser timezone when usertimezone is not an IANA zone', async() => {
        (globalThis as any).M.cfg.userId = 0;
        (globalThis as any).M.cfg.usertimezone = 'UTC+1';

        const {container} = await renderCard(makeSummary('Exam format'));

        expect(container.querySelector('time')?.textContent).toMatch(/Sep 2026/);
    });

    it('formats the date in the language of the page when not logged in and it is not English', async() => {
        (globalThis as any).M.cfg.userId = 0;
        document.documentElement.lang = 'fr';
        try {
            const {container} = await renderCard(makeSummary('Exam format'));

            const text = container.querySelector('time')?.textContent ?? '';
            expect(text).toMatch(/2026/);
            expect(text).not.toBe('2 Sep 2026');
        } finally {
            document.documentElement.lang = '';
        }
    });

    it('falls back to the start time when created is missing', async() => {
        const summary = makeSummary('Exam format', {times: {modified: CREATED + 86400, start: CREATED, end: 0, locked: 0}});
        const {container} = await renderCard(summary);

        expect(container.querySelector('time')).toHaveAttribute('datetime', new Date(CREATED * 1000).toISOString());
    });

    it('renders the reply count as plain text in the footer', async() => {
        await renderCard(makeSummary('Exam format', {}, {replies: 1247}));

        const replies = screen.getByText('1,247 replies');
        expect(replies.closest('.mod_forum-discussioncard-footer')).not.toBeNull();
        expect(replies.closest('a')).toBeNull();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('uses the singular string for one reply', async() => {
        await renderCard(makeSummary('Exam format', {}, {replies: 1}));

        const reply = screen.getByText('1 reply');
        expect(reply).toBeInTheDocument();
        expect(reply.closest('a')).toBeNull();
    });

    it('renders a discussion with no replies as plain text', async() => {
        mockZero();
        await renderCard(makeSummary('Exam format', {}, {replies: 0}));

        const replies = screen.getByText('0 replies');
        expect(replies).toBeInTheDocument();
        expect(replies.closest('a')).toBeNull();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('renders a deleted starter as plain text even when the route includes a profile URL', async() => {
        await renderCard(makeSummary('Exam format', {}, {
            firstpostauthor: makeAuthor({
                id: 10,
                fullname: 'Deleted user',
                isdeleted: true,
                initials: null,
                urls: {profile: 'https://example.test/user/view.php?id=10', profileimage: null},
            }),
        }));

        expect(screen.getByText('Deleted user')).toBeInTheDocument();
        expect(screen.queryByRole('link', {name: 'Deleted user'})).not.toBeInTheDocument();
        expect(screen.getByTestId('avatar')).not.toHaveAttribute('data-initials');
    });

    it('keeps the content in one column container with the layout classes', async() => {
        const {container} = await renderCard(makeSummary('Exam format'));

        const article = container.querySelector('article.mod_forum-discussioncard')!;
        expect(article.querySelector('.mod_forum-card')).not.toBeNull();
        expect(article.querySelector('.mod_forum-discussioncard-title')).not.toBeNull();
        expect(article.querySelector('.mod_forum-discussioncard-author')).not.toBeNull();
        expect(article.querySelector('.mod_forum-discussioncard-footer')).not.toBeNull();
    });

    it('gives each card its own content and title id', async() => {
        await act(async() => {
            render(
                <>
                    <DiscussionCard summary={makeSummary('First')} tracked />
                    <DiscussionCard
                        summary={makeSummary('Second', {}, {firstpostauthor: makeAuthor({fullname: 'Alan Turing'})})}
                        tracked
                    />
                </>
            );
        });

        const first = screen.getByRole('article', {name: 'First'});
        const second = screen.getByRole('article', {name: 'Second'});
        expect(first).toHaveTextContent('Grace Adeyemi');
        expect(first).not.toHaveTextContent('Alan Turing');
        expect(second).toHaveTextContent('Alan Turing');
        expect(first.getAttribute('aria-labelledby')).not.toBe(second.getAttribute('aria-labelledby'));
    });

    it('dims a timed discussion that is hidden now, and shows its Timed badge', async() => {
        await renderCard(makeSummary('Exam format', timedHidden), true);

        expect(screen.getByRole('article')).toHaveClass('mod_forum-discussioncard-timedhidden');
        expect(await screen.findByText('Hidden since 1 January')).toBeInTheDocument();
    });

    it('dims a timed discussion that has not started yet', async() => {
        const notStarted = {
            timed: {istimed: true, visible: false},
            times: {modified: 0, start: Date.now() / 1000 + 86400, end: 0, locked: 0},
        };
        await renderCard(makeSummary('Exam format', notStarted), true);

        expect(screen.getByRole('article')).toHaveClass('mod_forum-discussioncard-timedhidden');
        expect(await screen.findByText('Hidden until 1 January')).toBeInTheDocument();
    });

    it.each([
        ['a timed discussion that is visible', {timed: {istimed: true, visible: true}}],
        ['a discussion that is not timed', {timed: {istimed: false, visible: true}}],
        ['a discussion whose timed state the user cannot see', {timed: {istimed: null, visible: null}}],
    ])('does not dim %s', async(_, discussion) => {
        await renderCard(makeSummary('Exam format', discussion), true);

        expect(screen.getByRole('article')).not.toHaveClass('mod_forum-discussioncard-timedhidden');
    });

    it('keeps the title as the name of the article when badges show', async() => {
        await renderCard(makeSummary('Exam format', {pinned: true, locked: true}), true);

        await screen.findByText('Locked');
        expect(screen.getByRole('article', {name: 'Exam format'})).toContainElement(screen.getByText('Pinned'));
    });

    it('links the unread count when read tracking is on', async() => {
        await renderCard(makeSummary('Exam format', {}, {unread: 38}), true);

        const link = await screen.findByRole('link', {name: '38 unread posts'});
        expect(link).toHaveAttribute('href', 'https://example.test/mod/forum/discuss.php?d=5#unread');
    });

    it('hides the unread count when read tracking is off', async() => {
        const summary = makeSummary('Exam format', {}, {unread: 38});
        let rerender!: ReturnType<typeof render>['rerender'];
        await act(async() => {
            ({rerender} = render(<DiscussionCard summary={summary} tracked />));
        });
        // The count shows with tracking on, so its absence below comes from tracking, not from loading.
        await screen.findByRole('link', {name: '38 unread posts'});

        await act(async() => {
            rerender(<DiscussionCard summary={summary} tracked={false} />);
        });

        expect(screen.queryByRole('link', {name: '38 unread posts'})).not.toBeInTheDocument();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('shows the badges of each card only', async() => {
        await act(async() => {
            render(
                <>
                    <DiscussionCard summary={makeSummary('First', {pinned: true})} tracked />
                    <DiscussionCard summary={makeSummary('Second', {locked: true})} tracked />
                </>
            );
        });

        await screen.findByText('Locked');
        expect(screen.getByRole('article', {name: 'First'})).toContainElement(screen.getByText('Pinned'));
        expect(screen.getByRole('article', {name: 'Second'})).toContainElement(screen.getByText('Locked'));
        expect(screen.getAllByTestId('ds-badge')).toHaveLength(2);
    });
});

/** Mock the plural string as it reads for zero replies. */
function mockZero(): void {
    (globalThis as any).mockString('replycountmany', 'mod_forum', '0 replies');
}
