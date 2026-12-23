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

namespace core_message\task;

use core\task\adhoc_task;
use core\task\manager;

/**
 * Ad hoc task that sends the same personal message to a batch of users.
 *
 * @package    core_message
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
class send_bulk_message_task extends adhoc_task {
    /** @var int The maximum number of recipients handled by a single task. */
    public const BATCH_SIZE = 500;

    #[\Override]
    public function get_name(): string {
        return get_string('tasksendbulkmessage', 'message');
    }

    /**
     * Queue a message to many users, split into one task per batch of recipients.
     *
     * @param int $userfromid The id of the user sending the message. The tasks run as this user.
     * @param array $recipientids The ids of the users to send the message to. Repeated and invalid ids are ignored.
     * @param string $message The message, in HTML format.
     * @return int The number of recipients the message has been queued for.
     */
    public static function queue(int $userfromid, array $recipientids, string $message): int {
        $recipientids = array_filter(array_unique(array_map('intval', $recipientids)), fn(int $id): bool => $id > 0);

        foreach (array_chunk($recipientids, self::BATCH_SIZE) as $batch) {
            $task = new self();
            $task->set_userid($userfromid);
            $task->set_custom_data([
                'recipientids' => $batch,
                'message' => $message,
            ]);
            manager::queue_adhoc_task($task);
        }

        return count($recipientids);
    }

    #[\Override]
    public function execute(): void {
        global $CFG, $DB;

        // Messaging may have been disabled since the task was queued.
        if (empty($CFG->messaging)) {
            mtrace('Messaging is disabled on this site. No messages have been sent.');
            return;
        }

        $data = $this->get_custom_data();
        if (empty($data->recipientids)) {
            mtrace('There are no recipients. No messages have been sent.');
            return;
        }

        $userfrom = \core_user::get_user($this->get_userid());
        if (!$userfrom || $userfrom->deleted || $userfrom->suspended) {
            mtrace('The sender is no longer available. No messages have been sent.');
            return;
        }

        // Users may have been deleted since the task was queued.
        [$insql, $params] = $DB->get_in_or_equal($data->recipientids, SQL_PARAMS_NAMED);
        $recipients = $DB->get_records_select('user', "id {$insql} AND deleted = 0", $params);

        $failedids = [];
        foreach ($recipients as $recipient) {
            // One recipient failing must not prevent the others from getting the message.
            try {
                $sent = message_post_message($userfrom, $recipient, $data->message, FORMAT_HTML);
            } catch (\Throwable $e) {
                $sent = false;
                mtrace_exception($e);
            }
            if (!$sent) {
                $failedids[] = (int) $recipient->id;
                mtrace("The message to the user with id {$recipient->id} could not be sent.");
            }
        }

        $total = count($recipients);
        $sentcount = $total - count($failedids);
        mtrace("Messages sent: {$sentcount} of {$total}.");

        if ($failedids) {
            // The custom data is saved with the failed task. Only keep the recipients who failed, so that the others do not
            // get the message again if an administrator runs the failed task by hand. A recipient whose message was saved
            // before the failure can still get it twice, as there is no way to know that from here.
            $data->recipientids = $failedids;
            $this->set_custom_data($data);

            // Mark the task as failed, so that it shows as such in the task logs and in the list of ad hoc tasks.
            throw new \core\exception\moodle_exception(
                'sendbulkmessagesentwitherrors',
                'message',
                '',
                (object) ['sent' => $sentcount, 'total' => $total],
            );
        }
    }

    /**
     * Do not let cron retry the task.
     *
     * If the task stops abnormally, there is no record of who already got the message, so a retry would send it to them again.
     *
     * @return bool
     */
    #[\Override]
    public function retry_until_success(): bool {
        return false;
    }
}
