import{Alert as o}from"@moodlehq/design-system";import{useForumString as a}from"@moodle/lms/mod_forum/discussionlist/useForumString";import{jsx as f}from"react/jsx-runtime";/**
 * Alert shared by the empty and error states of the forum discussion list.
 *
 * It shows a given message, or else a mod_forum string, and cannot be dismissed.
 *
 * @module     mod_forum/discussionlist/components/StateAlert
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function l({type:r,identifier:s,message:e,className:i}){const n=a(e===void 0?s:void 0),t=e??n;return t===""?null:f(o,{type:r,message:t,isDismissible:!1,className:i})}export{l as default};
