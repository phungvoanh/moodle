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
 * Tests for mod_forum/discussionlist/components/LoadingState.
 *
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {getString} from '@moodle/lms/core/stringUtils';
import LoadingState from '@moodle/lms/mod_forum/discussionlist/components/LoadingState';

jest.mock('@moodle/lms/core/stringUtils', () => {
    const actual = jest.requireActual('@moodle/lms/core/stringUtils');
    return {...actual, getString: jest.fn(actual.getString)};
});

describe('mod_forum/discussionlist/components/LoadingState', () => {
    beforeEach(() => {
        mockString('loadingdiscussions', 'mod_forum', 'Loading discussions');
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('renders its root element, status role, loading text, and default placeholder rows without inline styles', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<LoadingState delay={0} />));
        });

        const root = container.querySelector('.mod_forum-discussionlist-loading');
        expect(root).toBeInTheDocument();
        expect(root).toHaveAttribute('role', 'status');
        expect(screen.getByText('Loading discussions')).toBeInTheDocument();
        const items = container.querySelectorAll('.mod_forum-discussioncard-skeleton');
        expect(items).toHaveLength(3);
        for (const item of items) {
            expect(item).toHaveAttribute('aria-hidden', 'true');
        }
        const header = container.querySelector('.mod_forum-discussionlist-loading-header');
        expect(header).toHaveAttribute('aria-hidden', 'true');
        expect(header?.querySelectorAll('.mod_forum-skeleton-bar')).toHaveLength(3);
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('renders a custom number of placeholder rows when count is provided', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<LoadingState count={5} delay={0} />));
        });

        expect(container.querySelectorAll('.mod_forum-discussioncard-skeleton')).toHaveLength(5);
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('waits 300 ms by default before showing the placeholder', async() => {
        jest.useFakeTimers();
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<LoadingState />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-loading')).not.toBeInTheDocument();

        await act(async() => {
            jest.advanceTimersByTime(299);
        });
        expect(container.querySelector('.mod_forum-discussionlist-loading')).not.toBeInTheDocument();

        await act(async() => {
            jest.advanceTimersByTime(1);
        });
        expect(container.querySelector('.mod_forum-discussionlist-loading')).toBeInTheDocument();
        expect(container.querySelectorAll('.mod_forum-discussioncard-skeleton')).toHaveLength(3);
    });

    it('never shows the placeholder when it is unmounted before the delay ends', async() => {
        jest.useFakeTimers();
        let container!: HTMLElement;
        let unmount!: () => void;
        await act(async() => {
            ({container, unmount} = render(<LoadingState delay={500} />));
        });

        unmount();
        await act(async() => {
            jest.advanceTimersByTime(1000);
        });

        expect(container.querySelector('.mod_forum-discussionlist-loading')).not.toBeInTheDocument();
    });

    it('keeps the placeholder when the loading text cannot be loaded', async() => {
        jest.mocked(getString).mockRejectedValueOnce(new Error('Offline'));

        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<LoadingState delay={0} />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-loading')).toBeInTheDocument();
        expect(container.querySelectorAll('.mod_forum-discussioncard-skeleton')).toHaveLength(3);
        expect(screen.queryByText('Loading discussions')).not.toBeInTheDocument();
    });
});
