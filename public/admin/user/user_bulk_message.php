<?php
require_once('../../config.php');
require_once($CFG->libdir.'/adminlib.php');
require_once(__DIR__ . '/lib.php');
require_once('user_message_form.php');

$msg     = optional_param('msg', '', PARAM_RAW);
$confirm = optional_param('confirm', 0, PARAM_BOOL);

admin_externalpage_setup('userbulk');
require_capability('moodle/site:manageallmessaging', context_system::instance());

$returnurl = optional_param('returnurl', '', PARAM_LOCALURL);
$return = new moodle_url($returnurl ?: '/admin/user/user_bulk.php');

if (empty($SESSION->bulk_users)) {
    redirect($return);
}

if (empty($CFG->messaging)) {
    throw new \moodle_exception('messagingdisable', 'error');
}

$PAGE->set_primary_active_tab('siteadminnode');
$PAGE->set_secondary_active_tab('users');

if ($confirm and !empty($msg) and confirm_sesskey()) {
    // The message body comes from the HTML editor, so the task sends it in HTML format.
    $recipientcount = \core_message\task\send_bulk_message_task::queue($USER->id, $SESSION->bulk_users, $msg);
    redirect(
        $return,
        get_string('messagequeued', 'bulkusers', $recipientcount),
        null,
        \core\output\notification::NOTIFY_SUCCESS,
    );
}

$msgform = new user_message_form('user_bulk_message.php');
$msgform->set_data(['returnurl' => $returnurl]);

if ($msgform->is_cancelled()) {
    redirect($return);

} else if ($formdata = $msgform->get_data()) {
    $options = new stdClass();
    $options->para     = false;
    $options->newlines = true;
    $options->trusted = trusttext_trusted(\context_system::instance());

    $msg = format_text($formdata->messagebody['text'], $formdata->messagebody['format'], $options);

    // Only list the first users, as there may be too many of them to display.
    $listedusers = array_slice($SESSION->bulk_users, 0, MAX_BULK_USERS, true);
    [$in, $params] = $DB->get_in_or_equal($listedusers);
    $userlist = $DB->get_records_select_menu('user', "id $in", $params, 'fullname', 'id,'.$DB->sql_fullname().' AS fullname');
    $usernames = implode(', ', $userlist);
    if (count($SESSION->bulk_users) > MAX_BULK_USERS) {
        $usernames .= ', ...';
    }
    echo $OUTPUT->header();
    echo $OUTPUT->heading(get_string('confirmation', 'admin'));
    echo $OUTPUT->box($msg, 'boxwidthnarrow boxaligncenter generalbox', 'preview'); //TODO: clean once we start using proper text formats here

    $formcontinue = new single_button(new moodle_url('user_bulk_message.php',
        ['confirm' => 1, 'msg' => $msg, 'returnurl' => $returnurl]),
        get_string('yes')); // TODO: clean once we start using proper text formats here.
    $formcancel = new single_button($return, get_string('no'), 'get');
    echo $OUTPUT->confirm(get_string('confirmmessage', 'bulkusers', $usernames), $formcontinue, $formcancel);
    echo $OUTPUT->footer();
    die;
}

echo $OUTPUT->header();
$msgform->display();
echo $OUTPUT->footer();
