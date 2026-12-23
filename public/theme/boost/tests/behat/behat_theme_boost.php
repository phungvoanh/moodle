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

// NOTE: no MOODLE_INTERNAL test here, this file may be required by behat before including /config.php.

require_once(__DIR__ . '/../../../../lib/behat/behat_base.php');

use Behat\Mink\Exception\ExpectationException;

/**
 * Boost theme related step definitions.
 *
 * @package    theme_boost
 * @category   test
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class behat_theme_boost extends behat_base {
    /**
     * Override the maximum width of the course content, as an administrator would in the raw initial SCSS setting.
     *
     * @Given /^the course content maximum width is set to "(?P<width>[^"]*)"$/
     * @param string $width Any value for the SCSS variable.
     */
    public function the_course_content_maximum_width_is_set_to(string $width): void {
        set_config('scsspre', "\$course-content-maxwidth: {$width};", 'theme_boost');
        // The admin setting does the same when it is saved, so the theme is compiled again with the new value.
        theme_reset_all_caches();
        // Compile it now. Otherwise the first page gets the previous CSS while the new one is generated in the background.
        theme_build_css_for_themes([theme_config::load('boost')], ['ltr']);
    }

    /**
     * Check that the drawers, or the toggle buttons of the closed ones, sit on each side of the content column.
     *
     * @Then /^the course drawers should be beside the content column$/
     */
    public function the_course_drawers_should_be_beside_the_content_column(): void {
        $script = <<<JS
            return (() => {
                const box = selector => {
                    const {left, right} = document.querySelector(selector).getBoundingClientRect();
                    return {left, right};
                };
                const page = document.getElementById('page');
                const main = document.querySelector('.main-inner');
                const role = main.querySelector('[role="main"]');
                return JSON.stringify({
                    main: box('.main-inner'),
                    // The drawers may overlap the padding of the content column, but not the content itself.
                    padding: parseFloat(getComputedStyle(main).paddingLeft) + parseFloat(getComputedStyle(role).paddingLeft),
                    viewport: document.documentElement.clientWidth,
                    left: box(page.classList.contains('show-drawer-left')
                        ? '#theme_boost-drawers-courseindex' : '.drawer-left-toggle'),
                    right: box(page.classList.contains('show-drawer-right')
                        ? '#theme_boost-drawers-blocks' : '.drawer-right-toggle'),
                });
            })();
JS;
        $result = json_decode($this->evaluate_script($script), true);
        if (!$result) {
            throw new ExpectationException('Could not measure the position of the course drawers.', $this->getSession());
        }

        ['main' => $main, 'padding' => $padding, 'viewport' => $viewport, 'left' => $left, 'right' => $right] = $result;
        // Allow for subpixel rounding.
        $padding++;

        if ($left['left'] < -1 || $left['right'] > $main['left'] + $padding) {
            throw new ExpectationException(
                "The course index side ({$left['left']} to {$left['right']}) is not beside the content column, " .
                    "which starts at {$main['left']}.",
                $this->getSession()
            );
        }
        if ($right['right'] > $viewport + 1 || $right['left'] < $main['right'] - $padding) {
            throw new ExpectationException(
                "The block drawer side ({$right['left']} to {$right['right']}) is not beside the content column, " .
                    "which ends at {$main['right']}.",
                $this->getSession()
            );
        }
    }
}
