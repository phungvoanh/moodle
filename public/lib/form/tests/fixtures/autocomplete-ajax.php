<?php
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
 * Test form for testing how the autocomplete element handles failed and overlapping AJAX requests.
 *
 * @package   core_form
 * @copyright 2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */

require_once(__DIR__ . '/../../../../config.php');
require_once($CFG->libdir . '/formslib.php');

if (!defined('BEHAT_SITE_RUNNING')) {
    throw new coding_exception('This fixture can only be used in Behat tests.');
}
require_login();
require_capability('moodle/site:config', context_system::instance());

$PAGE->set_context(context_system::instance());
$PAGE->set_url('/lib/form/tests/fixtures/autocomplete-ajax.php');

// A data source which controls the order in which its searches are answered:
// - "failing" is rejected.
// - "first" is only answered once "second" has been answered.
// - Anything else is answered immediately.
$PAGE->requires->js_amd_inline(<<<'JS'
define('core_form/fixture_datasource', [], function() {
    let answerFirst = null;
    return {
        allowConcurrentRequests: true,
        processResults: (selector, results) => results,
        transport: (selector, query, success, failure) => {
            const answer = () => success([{value: query, label: `Result for ${query}`}]);
            if (query === 'failing') {
                failure(new Error('The search failed'));
            } else if (query === 'first') {
                answerFirst = answer;
            } else {
                answer();
                if (answerFirst) {
                    window.setTimeout(answerFirst, 200);
                    answerFirst = null;
                }
            }
        },
    };
});

require(['core/pending'], function(Pending) {
    const search = (query) => {
        const input = document.querySelector('[data-fieldtype="autocomplete"] input[type="text"]');
        input.focus();
        input.value = query;
        input.dispatchEvent(new InputEvent('input', {bubbles: true}));
    };

    const waitFor = (callback) => new Promise((resolve) => {
        const interval = window.setInterval(() => {
            const result = callback();
            if (result) {
                window.clearInterval(interval);
                resolve(result);
            }
        }, 50);
    });

    // Behat waits for pending JavaScript, and stops on error dialogues, between steps.
    // Each sequence of searches must therefore run within a single step.
    const actions = {
        failure: async() => {
            search('failing');
            const close = await waitFor(() => document.querySelector('.moodle-dialogue .closebutton'));
            close.click();
            await waitFor(() => !document.querySelector('.moodle-dialogue .closebutton'));
            search('retry');
        },
        overlap: async() => {
            search('first');
            // Wait for longer than the delay applied to typing, so that the first search has been sent.
            await new Promise((resolve) => window.setTimeout(resolve, 600));
            search('second');
        },
    };

    document.addEventListener('click', async(e) => {
        const button = e.target.closest('[data-action="run-searches"]');
        if (button) {
            const pending = new Pending('core_form/fixture:run-searches');
            await actions[button.dataset.sequence]();
            pending.resolve();
        }
    });
});
JS);

/**
 * The form class for our test.
 *
 * @package   core_form
 * @copyright 2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license   http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class test_autocomplete_ajax_form extends moodleform {
    #[\Override]
    protected function definition() {
        $this->_form->addElement(
            'autocomplete',
            'search',
            'Search field',
            [],
            ['ajax' => 'core_form/fixture_datasource', 'multiple' => true],
        );
    }
}

echo $OUTPUT->header();

$form = new test_autocomplete_ajax_form();
$form->display();

$sequences = [
    'failure' => 'Search again after a failure',
    'overlap' => 'Change the search before it finishes',
];
foreach ($sequences as $sequence => $label) {
    echo html_writer::tag('button', $label, [
        'type' => 'button',
        'data-action' => 'run-searches',
        'data-sequence' => $sequence,
    ]);
}

echo $OUTPUT->footer();
