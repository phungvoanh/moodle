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
 * Tests for mod_forum/discussionlist/components/ErrorState.
 *
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

import {act, render, screen} from '@testing-library/react';
import {getString} from '@moodle/lms/core/stringUtils';
import ErrorState from '@moodle/lms/mod_forum/discussionlist/components/ErrorState';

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

describe('mod_forum/discussionlist/components/ErrorState', () => {
    beforeEach(() => {
        mockString('discussionsloaderror', 'mod_forum', 'Couldn\'t load the discussions.');
    });

    it('renders a danger alert with the default message and no inline styles', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<ErrorState />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-error')).toBeInTheDocument();
        expect(screen.getByTestId('alert')).toHaveAttribute('data-type', 'danger');
        expect(screen.getByTestId('alert')).toHaveAttribute('data-dismissible', 'false');
        expect(screen.getByText('Couldn\'t load the discussions.')).toBeInTheDocument();
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('renders a custom error message when provided', async() => {
        let container!: HTMLElement;
        await act(async() => {
            ({container} = render(<ErrorState message='Failed to load discussions' />));
        });

        expect(container.querySelector('.mod_forum-discussionlist-error')).toBeInTheDocument();
        expect(screen.getByText('Failed to load discussions')).toBeInTheDocument();
        expect(container.querySelectorAll('[style]')).toHaveLength(0);
    });

    it('renders nothing when the string cannot be loaded', async() => {
        jest.mocked(getString).mockRejectedValueOnce(new Error('Offline'));

        await act(async() => {
            render(<ErrorState />);
        });

        expect(screen.queryByTestId('alert')).not.toBeInTheDocument();
    });
});
