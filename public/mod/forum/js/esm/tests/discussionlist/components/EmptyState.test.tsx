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
 * Tests for mod_forum/discussionlist/components/EmptyState.
 *
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {getString} from '@moodle/lms/core/stringUtils';
import EmptyState from '@moodle/lms/mod_forum/discussionlist/components/EmptyState';

jest.mock('@moodlehq/design-system', () => ({
    Alert: (props: {type?: string; message: string; className?: string; isDismissible?: boolean}) => (
        <div
            data-testid='alert'
            data-type={props.type}
            data-dismissible={String(props.isDismissible)}
            className={props.className}
        >
            {props.message}
        </div>
    ),
}), {virtual: true});

jest.mock('@moodle/lms/core/stringUtils', () => {
    const actual = jest.requireActual('@moodle/lms/core/stringUtils');
    return {...actual, getString: jest.fn(actual.getString)};
});

describe('mod_forum/discussionlist/components/EmptyState', () => {
    beforeEach(() => {
        mockString('nodiscussions', 'mod_forum', 'There are no discussion topics yet in this forum.');
        mockString('nonews', 'mod_forum', 'No announcements have been posted yet.');
        mockString('noquestions', 'mod_forum', 'There are no questions yet in this forum.');
    });

    it('renders an info alert with the default message and no inline styles', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<EmptyState />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-empty')).toBeInTheDocument();
        expect(screen.getByTestId('alert')).toHaveAttribute('data-type', 'info');
        expect(screen.getByTestId('alert')).toHaveAttribute('data-dismissible', 'false');
        expect(screen.getByText('There are no discussion topics yet in this forum.')).toBeInTheDocument();
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('renders a custom message when provided', async() => {
        await act(async() => {
            render(<EmptyState message='Nothing here' />);
        });

        expect(screen.getByText('Nothing here')).toBeInTheDocument();
        expect(screen.queryByText('There are no discussion topics yet in this forum.')).not.toBeInTheDocument();
    });

    it.each([
        ['general', 'There are no discussion topics yet in this forum.'],
        ['eachuser', 'There are no discussion topics yet in this forum.'],
        ['news', 'No announcements have been posted yet.'],
        ['qanda', 'There are no questions yet in this forum.'],
    ])('renders the message of the %s forum type', async(type, expected) => {
        await act(async() => {
            render(<EmptyState type={type} />);
        });

        expect(screen.getByTestId('alert')).toHaveTextContent(expected);
    });

    it('renders nothing when the string cannot be loaded', async() => {
        jest.mocked(getString).mockRejectedValueOnce(new Error('Offline'));

        await act(async() => {
            render(<EmptyState />);
        });

        expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
    });
});
