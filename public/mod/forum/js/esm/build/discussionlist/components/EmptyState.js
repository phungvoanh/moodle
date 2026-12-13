import s from"@moodle/lms/mod_forum/discussionlist/components/StateAlert";import{jsx as i}from"react/jsx-runtime";/**
 * Empty state of the forum discussion list.
 *
 * Follows the empty state design: an info alert telling the user the forum has no discussions yet, in the words of
 * the forum type.
 *
 * @module     mod_forum/discussionlist/components/EmptyState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const n={news:"nonews",qanda:"noquestions"};function o({type:t="general",message:e}){return i(s,{type:"info",identifier:n[t]??"nodiscussions",message:e,className:"mod_forum-discussionlist-empty"})}export{o as default};
