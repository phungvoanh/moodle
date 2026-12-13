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
import EmptyState from '@moodle/lms/mod_forum/discussionlist/components/EmptyState';

jest.mock('@moodlehq/design-system', () => ({
    Alert: (props: {type?: string; message: string}) => (
        <div data-testid='alert' data-type={props.type}>
            {props.message}
        </div>
    ),
}), {virtual: true});

describe('mod_forum/discussionlist/components/EmptyState', () => {
    beforeEach(() => {
        mockString('nodiscussions', 'mod_forum', 'There are no discussion topics yet in this forum.');
    });

    it('renders an info alert with the default message and no inline styles', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<EmptyState />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-empty')).toBeInTheDocument();
        expect(screen.getByTestId('alert')).toHaveAttribute('data-type', 'info');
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
});
