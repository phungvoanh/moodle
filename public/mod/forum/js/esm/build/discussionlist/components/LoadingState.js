import{useEffect as u,useState as m}from"react";import l from"./DiscussionCardSkeleton";import c from"@moodle/lms/core/String";import{jsx as s,jsxs as t}from"react/jsx-runtime";/**
 * Loading state placeholder for the forum discussion list.
 *
 * Follows the loading state design: a bordered list holding a header row of placeholder bars, then the discussion card skeletons.
 * The bars are temporary and can be swapped for the shared placeholder (MDL-89193) once available.
 * This component announces the loading; the skeletons themselves are hidden from assistive technology.
 *
 * @module     mod_forum/discussionlist/components/LoadingState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const f=3,g=300,e="mod_forum-discussionlist-loading-bar bg-pulse-grey";function _({count:r=f,delay:i=g}){const[d,o]=m(i<=0);return u(()=>{if(i<=0){o(!0);return}o(!1);const n=setTimeout(()=>{o(!0)},i);return()=>{clearTimeout(n)}},[i]),d?t("div",{className:"mod_forum-discussionlist-loading",role:"status",children:[s("span",{className:"visually-hidden",children:s(c,{identifier:"loadingdiscussions",component:"mod_forum"})}),t("div",{className:"mod_forum-discussionlist-loading-header","aria-hidden":"true",children:[s("div",{className:`${e} mod_forum-discussionlist-loading-header-main`}),s("div",{className:`${e} mod_forum-discussionlist-loading-header-column`}),s("div",{className:`${e} mod_forum-discussionlist-loading-header-column`})]}),Array.from({length:r},(n,a)=>s(l,{},a))]}):null}export{_ as default};
