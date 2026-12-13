var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
/**
 * Loading state placeholder for the forum discussion list.
 *
 * Follows the loading state design: a bordered list holding a header row of placeholder bars, then the discussion card skeletons.
 * This component announces the loading; the skeletons themselves are hidden from assistive technology.
 *
 * @module     mod_forum/discussionlist/components/LoadingState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import DiscussionCardSkeleton from "@moodle/lms/mod_forum/discussionlist/components/DiscussionCardSkeleton";
import SkeletonBar from "@moodle/lms/mod_forum/discussionlist/components/SkeletonBar";
import { useForumString } from "@moodle/lms/mod_forum/discussionlist/useForumString";
const DEFAULT_ROW_COUNT = 3;
const DEFAULT_DELAY_MS = 300;
function LoadingState({ count = DEFAULT_ROW_COUNT, delay = DEFAULT_DELAY_MS }) {
  const [isVisible, setIsVisible] = useState(delay <= 0);
  const loadingText = useForumString("loadingdiscussions");
  useEffect(() => {
    if (delay <= 0) {
      setIsVisible(true);
      return void 0;
    }
    setIsVisible(false);
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    return () => {
      clearTimeout(timer);
    };
  }, [delay]);
  return /* @__PURE__ */ jsxDEV("div", { className: isVisible ? "mod_forum-discussionlist-loading" : void 0, role: "status", children: isVisible && /* @__PURE__ */ jsxDEV(Fragment, { children: [
    /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: loadingText }, void 0, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 73,
      columnNumber: 21
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussionlist-loading-header", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxDEV(SkeletonBar, { className: "mod_forum-discussionlist-loading-header-main" }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 75,
        columnNumber: 25
      }, this),
      /* @__PURE__ */ jsxDEV(SkeletonBar, { className: "mod_forum-discussionlist-loading-header-column" }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 76,
        columnNumber: 25
      }, this),
      /* @__PURE__ */ jsxDEV(SkeletonBar, { className: "mod_forum-discussionlist-loading-header-column" }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 77,
        columnNumber: 25
      }, this)
    ] }, void 0, true, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 74,
      columnNumber: 21
    }, this),
    Array.from({ length: count }, (_, index) => /* @__PURE__ */ jsxDEV(DiscussionCardSkeleton, {}, index, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 80,
      columnNumber: 25
    }, this))
  ] }, void 0, true, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
    lineNumber: 72,
    columnNumber: 17
  }, this) }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
    lineNumber: 70,
    columnNumber: 9
  }, this);
}
__name(LoadingState, "LoadingState");
export {
  LoadingState as default
};
//# sourceMappingURL=LoadingState.dev.js.map
