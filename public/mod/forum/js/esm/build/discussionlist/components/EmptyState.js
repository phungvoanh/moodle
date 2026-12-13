import{useEffect as n,useState as m}from"react";import{Alert as u}from"@moodlehq/design-system";import{getString as l}from"@moodle/lms/core/stringUtils";import{jsx as i}from"react/jsx-runtime";/**
 * Empty state of the forum discussion list.
 *
 * Follows the empty state design: an info alert telling the user there are no discussion topics yet.
 *
 * @module     mod_forum/discussionlist/components/EmptyState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function a({message:t}){const[o,r]=m("");n(()=>{let s=!1;return t===void 0&&l("nodiscussions","mod_forum").then(f=>{s||r(f)}),()=>{s=!0}},[t]);const e=t??o;return e===""?null:i("div",{className:"mod_forum-discussionlist-empty",children:i(u,{type:"info",message:e,isDismissible:!1})})}export{a as default};
