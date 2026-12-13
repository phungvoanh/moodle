import{jsx as r}from"react/jsx-runtime";/**
 * Grey, pulsing placeholder bar shared by the loading placeholders of the discussion list.
 *
 * Every bar shares this markup; its size comes from the given class.
 *
 * @module     mod_forum/discussionlist/components/SkeletonBar
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */function o({className:e}){return r("div",{className:`mod_forum-skeleton-bar ${e} bg-pulse-grey`})}export{o as default};
