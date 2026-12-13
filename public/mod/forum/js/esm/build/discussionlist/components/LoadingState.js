import{useEffect as m,useState as l}from"react";import c from"@moodle/lms/mod_forum/discussionlist/components/DiscussionCardSkeleton";import e from"@moodle/lms/mod_forum/discussionlist/components/SkeletonBar";import{useForumString as f}from"@moodle/lms/mod_forum/discussionlist/useForumString";import{Fragment as S,jsx as s,jsxs as r}from"react/jsx-runtime";/**
 * Loading state placeholder for the forum discussion list.
 *
 * Follows the loading state design: a bordered list holding a header row of placeholder bars, then the discussion card skeletons.
 * This component announces the loading; the skeletons themselves are hidden from assistive technology.
 *
 * @module     mod_forum/discussionlist/components/LoadingState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const g=3,p=300;function _({count:a=g,delay:o=p}){const[t,i]=l(o<=0),d=f("loadingdiscussions");return m(()=>{if(o<=0){i(!0);return}i(!1);const n=setTimeout(()=>{i(!0)},o);return()=>{clearTimeout(n)}},[o]),s("div",{className:t?"mod_forum-discussionlist-loading":void 0,role:"status",children:t&&r(S,{children:[s("span",{className:"visually-hidden",children:d}),r("div",{className:"mod_forum-discussionlist-loading-header","aria-hidden":"true",children:[s(e,{className:"mod_forum-discussionlist-loading-header-main"}),s(e,{className:"mod_forum-discussionlist-loading-header-column"}),s(e,{className:"mod_forum-discussionlist-loading-header-column"})]}),Array.from({length:a},(n,u)=>s(c,{},u))]})})}export{_ as default};
