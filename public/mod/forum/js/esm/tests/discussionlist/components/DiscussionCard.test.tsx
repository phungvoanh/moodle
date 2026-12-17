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
import type {DiscussionAuthor, DiscussionSummary} from '../../../src/discussionlist/types';

// The design system is ESM-only and unresolvable by Jest's CJS resolver.
jest.mock('@moodlehq/design-system', () => ({
    Avatar: (props: {initials?: string; imageSrc?: string; alt?: string}) => (
        <span data-testid='avatar' data-initials={props.initials} data-src={props.imageSrc} data-alt={props.alt} />
    ),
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
 * @param overrides The summary fields to change.
 * @returns The summary.
 */
const makeSummary = (name: string, overrides: Partial<DiscussionSummary> = {}): DiscussionSummary => ({
    id: 5,
    replies: 3,
    unread: 0,
    latestpostid: 9,
    discussion: {
        id: 5,
        name,
        times: {modified: CREATED + 86400, start: 0, end: 0, locked: 0, created: CREATED},
        urls: {
            view: 'https://example.test/mod/forum/discuss.php?d=5',
            viewlatest: 'https://example.test/mod/forum/discuss.php?d=5#p9',
        },
    },
    firstpostauthor: makeAuthor(),
    latestpostauthor: makeAuthor({id: 11, fullname: 'Grace Hopper'}),
    ...overrides,
}) as DiscussionSummary;

/**
 * Render a card and wait for its strings.
 *
 * @param summary The summary to render.
 * @returns The render result.
 */
const renderCard = async(summary: DiscussionSummary) => {
    let result!: ReturnType<typeof render>;
    await act(async() => {
        result = render(<DiscussionCard summary={summary} />);
    });
    return result;
};

beforeEach(() => {
    const mock = (globalThis as any).mockString;
    mock('startedby', 'mod_forum', 'Started by');
    mock('replycountone', 'mod_forum', '1 reply');
    mock('replycountmany', 'mod_forum', '1,247 replies');
});

describe('DiscussionCard', () => {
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

    it('renders only the created time as a time element', async() => {
        const {container} = await renderCard(makeSummary('Exam format'));

        const times = container.querySelectorAll('time');
        expect(times).toHaveLength(1);
        expect(times[0]).toHaveAttribute('datetime', new Date(CREATED * 1000).toISOString());
        expect(times[0].textContent).toBe('2 Sep 2026');
    });

    it('formats the date in the language of the page when it is not English', async() => {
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
        const summary = makeSummary('Exam format');
        summary.discussion.times = {modified: CREATED + 86400, start: CREATED, end: 0, locked: 0};
        const {container} = await renderCard(summary);

        expect(container.querySelector('time')).toHaveAttribute('datetime', new Date(CREATED * 1000).toISOString());
    });

    it('renders the reply count as plain text in the footer', async() => {
        await renderCard(makeSummary('Exam format', {replies: 1247}));

        const replies = screen.getByText('1,247 replies');
        expect(replies.closest('.mod_forum-discussioncard-footer')).not.toBeNull();
        expect(replies.closest('a')).toBeNull();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('uses the singular string for one reply', async() => {
        await renderCard(makeSummary('Exam format', {replies: 1}));

        const reply = screen.getByText('1 reply');
        expect(reply).toBeInTheDocument();
        expect(reply.closest('a')).toBeNull();
    });

    it('renders a discussion with no replies as plain text', async() => {
        mockZero();
        await renderCard(makeSummary('Exam format', {replies: 0}));

        const replies = screen.getByText('0 replies');
        expect(replies).toBeInTheDocument();
        expect(replies.closest('a')).toBeNull();
        expect(screen.getAllByRole('link')).toHaveLength(1);
    });

    it('renders a deleted starter as plain text even when the route includes a profile URL', async() => {
        await renderCard(makeSummary('Exam format', {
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
                    <DiscussionCard summary={makeSummary('First')} />
                    <DiscussionCard summary={makeSummary('Second', {firstpostauthor: makeAuthor({fullname: 'Alan Turing'})})} />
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
});

/** Mock the plural string as it reads for zero replies. */
function mockZero(): void {
    (globalThis as any).mockString('replycountmany', 'mod_forum', '0 replies');
}
