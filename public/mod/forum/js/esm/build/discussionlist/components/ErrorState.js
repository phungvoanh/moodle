import e from"@moodle/lms/mod_forum/discussionlist/components/StateAlert";import{jsx as o}from"react/jsx-runtime";/**
 * Error state of the forum discussion list.
 *
 * Follows the error state design: a danger alert telling the user the discussions could not be loaded.
 *
 * @module     mod_forum/discussionlist/components/ErrorState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function t({message:r}){return o(e,{type:"danger",identifier:"discussionsloaderror",message:r,className:"mod_forum-discussionlist-error"})}export{t as default};
