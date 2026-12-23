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

use core\task\manager;

/**
 * Tests for the ad hoc task that sends a message to many users.
 *
 * @package    core_message
 * @category   test
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
#[\PHPUnit\Framework\Attributes\CoversClass(send_bulk_message_task::class)]
final class send_bulk_message_task_test extends \advanced_testcase {
    /**
     * Every recipient ends up in exactly one task, and no task is larger than the batch size.
     *
     * @param int $recipientcount
     * @param int[] $expectedsizes The number of recipients in each task, smallest first.
     */
    #[\PHPUnit\Framework\Attributes\DataProvider('queue_batches_provider')]
    public function test_queue_batches(int $recipientcount, array $expectedsizes): void {
        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();
        // The task is not run here, so the recipients do not need to exist.
        $recipientids = $recipientcount ? range(1001, 1000 + $recipientcount) : [];

        $this->assertSame($recipientcount, send_bulk_message_task::queue($sender->id, $recipientids, '<p>Hello</p>'));

        $queuedids = [];
        $sizes = [];
        foreach (manager::get_adhoc_tasks(send_bulk_message_task::class) as $task) {
            $this->assertEquals($sender->id, $task->get_userid());
            $this->assertSame('<p>Hello</p>', $task->get_custom_data()->message);
            $sizes[] = count($task->get_custom_data()->recipientids);
            array_push($queuedids, ...$task->get_custom_data()->recipientids);
        }
        sort($sizes);
        sort($queuedids);
        $this->assertSame($expectedsizes, $sizes);
        $this->assertSame($recipientids, $queuedids);
    }

    /**
     * Data provider for {@see test_queue_batches}.
     *
     * @return array[]
     */
    public static function queue_batches_provider(): array {
        $batchsize = send_bulk_message_task::BATCH_SIZE;
        return [
            'No recipients' => ['recipientcount' => 0, 'expectedsizes' => []],
            'One recipient' => ['recipientcount' => 1, 'expectedsizes' => [1]],
            'Exactly one batch' => ['recipientcount' => $batchsize, 'expectedsizes' => [$batchsize]],
            'One more than a batch' => ['recipientcount' => $batchsize + 1, 'expectedsizes' => [1, $batchsize]],
        ];
    }

    /**
     * The bulk user actions keep the ids as submitted by the browser, so they can be strings, repeated or invalid.
     */
    public function test_queue_cleans_recipient_ids(): void {
        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();

        $count = send_bulk_message_task::queue($sender->id, ['12' => '12', 'a' => 12, 'b' => '13', 'c' => 'x', 'd' => -1], 'Hello');

        $this->assertSame(2, $count);
        $tasks = manager::get_adhoc_tasks(send_bulk_message_task::class);
        $this->assertCount(1, $tasks);
        $this->assertSame([12, 13], reset($tasks)->get_custom_data()->recipientids);
    }

    /**
     * Sending the same message to the same users again is intentional, so it must not be treated as a duplicate.
     */
    public function test_queue_same_message_twice(): void {
        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();

        send_bulk_message_task::queue($sender->id, [12, 13], 'Hello');
        send_bulk_message_task::queue($sender->id, [12, 13], 'Hello');

        $this->assertCount(2, manager::get_adhoc_tasks(send_bulk_message_task::class));
    }

    /**
     * Each bulk message only goes to its own recipients, from its own sender, and nothing is sent before the tasks run.
     */
    public function test_execute_sends_messages(): void {
        $this->resetAfterTest();
        $generator = $this->getDataGenerator();
        $sender1 = $generator->create_user();
        $sender2 = $generator->create_user();
        $user1 = $generator->create_user();
        $user2 = $generator->create_user();
        $user3 = $generator->create_user();
        $sink = $this->redirectMessages();

        send_bulk_message_task::queue($sender1->id, [$user1->id, $user2->id], '<p>First <b>message</b></p>');
        send_bulk_message_task::queue($sender2->id, [$user3->id], '<p>Second message</p>');
        $this->assertSame(0, $sink->count());

        $this->expectOutputRegex('/Messages sent: 2 of 2\..*Messages sent: 1 of 1\./s');
        $this->runAdhocTasks(send_bulk_message_task::class);

        $sent = [];
        foreach ($sink->get_messages() as $message) {
            $this->assertEquals(FORMAT_HTML, $message->fullmessageformat);
            $sent[$message->useridto] = [(int) $message->useridfrom, $message->fullmessagehtml];
        }
        $this->assertSame(3, $sink->count());
        $this->assertSame([(int) $sender1->id, '<p>First <b>message</b></p>'], $sent[$user1->id]);
        $this->assertSame([(int) $sender1->id, '<p>First <b>message</b></p>'], $sent[$user2->id]);
        $this->assertSame([(int) $sender2->id, '<p>Second message</p>'], $sent[$user3->id]);
    }

    /**
     * Users who were deleted after the message was queued, or do not exist, are skipped without making the task fail.
     */
    public function test_execute_skips_missing_users(): void {
        $this->resetAfterTest();
        $generator = $this->getDataGenerator();
        $sender = $generator->create_user();
        $user = $generator->create_user();
        $deleteduser = $generator->create_user();
        send_bulk_message_task::queue($sender->id, [$deleteduser->id, $user->id + 1000, $user->id], '<p>Hello</p>');
        delete_user($deleteduser);
        $sink = $this->redirectMessages();

        $this->expectOutputRegex('/Messages sent: 1 of 1\./');
        $this->runAdhocTasks(send_bulk_message_task::class);

        $messages = $sink->get_messages();
        $this->assertCount(1, $messages);
        $this->assertEquals($user->id, $messages[0]->useridto);
    }

    /**
     * The sender can be one of the recipients, for example after selecting all the users of the site.
     */
    public function test_execute_with_sender_as_recipient(): void {
        global $DB;

        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();
        $user = $this->getDataGenerator()->create_user();
        send_bulk_message_task::queue($sender->id, [$sender->id, $user->id], '<p>Hello</p>');

        $this->expectOutputRegex('/Messages sent: 2 of 2\./');
        $this->runAdhocTasks(send_bulk_message_task::class);

        $selfconversation = \core_message\api::get_self_conversation($sender->id);
        $this->assertSame(1, $DB->count_records('messages', ['conversationid' => $selfconversation->id]));
        $this->assertSame(2, $DB->count_records('messages', ['useridfrom' => $sender->id]));
    }

    /**
     * Nothing is sent, and the task does not fail, when the sender can no longer send messages.
     *
     * @param string $field The user field that makes the sender unavailable.
     */
    #[\PHPUnit\Framework\Attributes\TestWith(['deleted'])]
    #[\PHPUnit\Framework\Attributes\TestWith(['suspended'])]
    public function test_execute_with_unavailable_sender(string $field): void {
        global $DB;

        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();
        $user = $this->getDataGenerator()->create_user();
        send_bulk_message_task::queue($sender->id, [$user->id], '<p>Hello</p>');
        $DB->set_field('user', $field, 1, ['id' => $sender->id]);
        $sink = $this->redirectMessages();

        // Cron cancels the task before it gets this far, so call the task directly.
        $tasks = manager::get_adhoc_tasks(send_bulk_message_task::class);
        $this->expectOutputRegex('/The sender is no longer available/');
        reset($tasks)->execute();

        $this->assertSame(0, $sink->count());
    }

    /**
     * A task without recipients finishes without doing anything.
     */
    public function test_execute_without_recipients(): void {
        $this->resetAfterTest();
        $task = new send_bulk_message_task();
        $task->set_userid($this->getDataGenerator()->create_user()->id);
        $sink = $this->redirectMessages();

        $this->expectOutputRegex('/There are no recipients/');
        $task->execute();

        $this->assertSame(0, $sink->count());
    }

    /**
     * Nothing is sent when messaging was disabled after the message was queued.
     */
    public function test_execute_with_messaging_disabled(): void {
        $this->resetAfterTest();
        $sender = $this->getDataGenerator()->create_user();
        $user = $this->getDataGenerator()->create_user();
        send_bulk_message_task::queue($sender->id, [$user->id], '<p>Hello</p>');
        set_config('messaging', 0);
        $sink = $this->redirectMessages();

        $this->expectOutputRegex('/Messaging is disabled on this site/');
        $this->runAdhocTasks(send_bulk_message_task::class);

        $this->assertSame(0, $sink->count());
    }

    /**
     * A failure for one recipient does not affect the others, and cron does not retry the failed task.
     *
     * When an administrator runs the failed task again, only the recipients who failed are sent the message.
     */
    public function test_execute_failure(): void {
        global $DB;

        $this->resetAfterTest();
        $generator = $this->getDataGenerator();
        $sender = $generator->create_user();
        $brokenuser = $generator->create_user();
        $user = $generator->create_user();

        // A conversation that has lost its members makes sending to this recipient throw an exception.
        $conversation = \core_message\api::create_conversation(
            \core_message\api::MESSAGE_CONVERSATION_TYPE_INDIVIDUAL,
            [$sender->id, $brokenuser->id],
        );
        $DB->delete_records('message_conversation_members', ['conversationid' => $conversation->id]);

        send_bulk_message_task::queue($sender->id, [$brokenuser->id, $user->id], '<p>Hello</p>');

        // Run the task in the same way as cron does.
        $this->expectOutputRegex(
            "/user with id {$brokenuser->id} could not be sent.*Messages sent: 1 of 2\..*"
                . "Message sent to 1 of 2 people.*Messages sent: 1 of 1\./s"
        );
        $task = manager::get_next_adhoc_task(time(), true, send_bulk_message_task::class);
        \core\cron::run_inner_adhoc_task($task);

        $conversationid = \core_message\api::get_conversation_between_users([$sender->id, $user->id]);
        $this->assertSame(1, $DB->count_records('messages', ['conversationid' => $conversationid]));

        // The failed task is kept for the administrator to see, but cron never picks it up again.
        $tasks = manager::get_adhoc_tasks(send_bulk_message_task::class);
        $this->assertCount(1, $tasks);
        $failedtask = reset($tasks);
        $this->assertSame(0, $failedtask->get_attempts_available());
        $this->assertSame([(int) $brokenuser->id], $failedtask->get_custom_data()->recipientids);
        $this->assertNull(manager::get_next_adhoc_task(time() + YEARSECS, true, send_bulk_message_task::class));

        // Remove the broken conversation, so that a new one can be created, then run the failed task by hand.
        \core_message\api::delete_all_conversation_data($conversation->id);
        \core\cron::run_adhoc_task($failedtask->get_id());

        $brokenconversationid = \core_message\api::get_conversation_between_users([$sender->id, $brokenuser->id]);
        $this->assertNotFalse($brokenconversationid);
        $this->assertSame(1, $DB->count_records('messages', ['conversationid' => $brokenconversationid]));
        $this->assertSame(1, $DB->count_records('messages', ['conversationid' => $conversationid]));
        $this->assertCount(0, manager::get_adhoc_tasks(send_bulk_message_task::class));
    }

    /**
     * The task name is loaded from the language pack.
     */
    public function test_get_name(): void {
        $this->assertSame(get_string('tasksendbulkmessage', 'message'), (new send_bulk_message_task())->get_name());
    }
}
