import{useEffect as n,useState as a}from"react";import{Alert as l}from"@moodlehq/design-system";import{getString as u}from"@moodle/lms/core/stringUtils";import{jsx as s}from"react/jsx-runtime";/**
 * Error state of the forum discussion list.
 *
 * Follows the error state design: a danger alert telling the user the discussions could not be loaded.
 *
 * @module     mod_forum/discussionlist/components/ErrorState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function d({message:e}){const[o,i]=a("");n(()=>{let t=!1;return e===void 0&&u("discussionsloaderror","mod_forum").then(f=>{t||i(f)}),()=>{t=!0}},[e]);const r=e??o;return r===""?null:s("div",{className:"mod_forum-discussionlist-error",children:s(l,{type:"danger",message:r,isDismissible:!1})})}export{d as default};
