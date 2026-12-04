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

declare(strict_types=1);

namespace core_user\table;

use advanced_testcase;
use core_table\local\filter\filter;
use core_table\local\filter\integer_filter;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\DataProvider;
use stdClass;

/**
 * Tests for the {@see participants} table class.
 *
 * @package    core_user
 * @category   test
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[CoversClass(participants::class)]
final class participants_test extends advanced_testcase {
    /**
     * Test that participants table sorting appends deterministic tie-breaker columns and returns expected order.
     *
     * @param array $sortdata Sort definitions passed to {@see participants::set_sortdata()}.
     * @param array $expectedcolumns Expected result of {@see participants::get_sort_columns()}.
     * @param array $expectedusernames Expected ordered list of usernames returned by the table query.
     * @param bool $expectresetbutton Whether the reset table preferences link should appear in rendered output.
     */
    #[DataProvider('sort_order_provider')]
    public function test_get_sort_columns_and_query_order(
        array $sortdata,
        array $expectedcolumns,
        array $expectedusernames,
        bool $expectresetbutton,
    ): void {
        global $PAGE;

        $this->resetAfterTest();
        $this->setAdminUser();

        $generator = $this->getDataGenerator();
        $course = $generator->create_course();

        // Create users so Liza has a smaller id than Ligo and dup1 has a smaller id than dup2.
        $usersdata = [
            ['username' => 'liza', 'firstname' => 'Liza', 'lastname' => 'Test', 'alternatename' => ''],
            ['username' => 'ligo', 'firstname' => 'Ligo', 'lastname' => 'Test', 'alternatename' => ''],
            ['username' => 'loud', 'firstname' => 'Loud', 'lastname' => 'Toys', 'alternatename' => ''],
            ['username' => 'dup1', 'firstname' => 'Alex', 'lastname' => 'Same', 'alternatename' => ''],
            ['username' => 'dup2', 'firstname' => 'Alex', 'lastname' => 'Same', 'alternatename' => ''],
        ];
        $usernamesbyid = [];
        foreach ($usersdata as $userdata) {
            $user = $generator->create_user($userdata);
            $generator->enrol_user($user->id, $course->id, 'student');
            $usernamesbyid[(int) $user->id] = $userdata['username'];
        }

        $table = new participants("user-index-participants-{$course->id}");
        $filterset = new participants_filterset();
        $filterset->add_filter(new integer_filter('courseid', filter::JOINTYPE_DEFAULT, [(int) $course->id]));
        $table->set_filterset($filterset);
        $table->guess_base_url();
        if (!empty($sortdata)) {
            $table->set_sortdata($sortdata);
        }

        $PAGE->set_url($table->baseurl);

        ob_start();
        try {
            $table->out(20, true);
        } finally {
            $output = ob_get_clean();
        }

        $this->assertSame($expectedcolumns, $table->get_sort_columns());

        $actualusernames = array_values(array_map(
            static fn(stdClass $user): string => $usernamesbyid[(int) $user->id],
            $table->rawdata,
        ));
        $this->assertSame($expectedusernames, $actualusernames);

        if ($expectresetbutton) {
            $this->assertStringContainsString(get_string('resettable'), $output);
        } else {
            $this->assertStringNotContainsString(get_string('resettable'), $output);
        }
    }

    /**
     * Data provider for {@see self::test_get_sort_columns_and_query_order()}.
     *
     * @return array[]
     */
    public static function sort_order_provider(): array {
        return [
            'Default sort' => [
                'sortdata' => [],
                'expectedcolumns' => [
                    'lastname' => SORT_ASC,
                    'firstname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['dup1', 'dup2', 'ligo', 'liza', 'loud'],
                'expectresetbutton' => false,
            ],
            'Last name descending' => [
                'sortdata' => [
                    ['sortby' => 'lastname', 'sortorder' => SORT_DESC],
                ],
                'expectedcolumns' => [
                    'lastname' => SORT_DESC,
                    'firstname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['loud', 'ligo', 'liza', 'dup1', 'dup2'],
                'expectresetbutton' => true,
            ],
            'Alternate name descending after last name descending' => [
                'sortdata' => [
                    ['sortby' => 'alternatename', 'sortorder' => SORT_DESC],
                    ['sortby' => 'lastname', 'sortorder' => SORT_DESC],
                ],
                'expectedcolumns' => [
                    'alternatename' => SORT_DESC,
                    'lastname' => SORT_DESC,
                    'firstname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['loud', 'ligo', 'liza', 'dup1', 'dup2'],
                'expectresetbutton' => true,
            ],
            'Alternate name ascending after last name descending' => [
                'sortdata' => [
                    ['sortby' => 'alternatename', 'sortorder' => SORT_ASC],
                    ['sortby' => 'lastname', 'sortorder' => SORT_DESC],
                ],
                'expectedcolumns' => [
                    'alternatename' => SORT_ASC,
                    'lastname' => SORT_DESC,
                    'firstname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['loud', 'ligo', 'liza', 'dup1', 'dup2'],
                'expectresetbutton' => true,
            ],
            'First name descending' => [
                'sortdata' => [
                    ['sortby' => 'firstname', 'sortorder' => SORT_DESC],
                ],
                'expectedcolumns' => [
                    'firstname' => SORT_DESC,
                    'lastname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['loud', 'liza', 'ligo', 'dup1', 'dup2'],
                'expectresetbutton' => true,
            ],
            'First name ascending' => [
                'sortdata' => [
                    ['sortby' => 'firstname', 'sortorder' => SORT_ASC],
                ],
                'expectedcolumns' => [
                    'firstname' => SORT_ASC,
                    'lastname' => SORT_ASC,
                    'id' => SORT_ASC,
                ],
                'expectedusernames' => ['dup1', 'dup2', 'ligo', 'liza', 'loud'],
                'expectresetbutton' => true,
            ],
        ];
    }
}
