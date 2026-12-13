import{useEffect as u,useState as s}from"react";import{getString as d}from"@moodle/lms/core/stringUtils";/**
 * Load a mod_forum language string for the discussion list states.
 *
 * view.php preloads the strings of the states, so they are available even when the network is down.
 * A string that still cannot be loaded stays empty instead of breaking the list.
 *
 * @module     mod_forum/discussionlist/useForumString
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=t=>{const[e,r]=s(null);return u(()=>{if(t===void 0)return;let n=!1;return(async()=>{try{const o=await d(t,"mod_forum");n||r({identifier:t,text:o})}catch{}})(),()=>{n=!0}},[t]),e!==null&&e.identifier===t?e.text:""};export{f as useForumString};
