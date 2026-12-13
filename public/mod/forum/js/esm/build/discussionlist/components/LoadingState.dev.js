var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Loading state placeholder for the forum discussion list.
 *
 * Follows the loading state design: a bordered list holding a header row of placeholder bars, then the discussion card skeletons.
 * The bars are temporary and can be swapped for the shared placeholder (MDL-89193) once available.
 * This component announces the loading; the skeletons themselves are hidden from assistive technology.
 *
 * @module     mod_forum/discussionlist/components/LoadingState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import DiscussionCardSkeleton from "./DiscussionCardSkeleton";
import String from "@moodle/lms/core/String";
const DEFAULT_ROW_COUNT = 3;
const DEFAULT_DELAY_MS = 300;
const BAR_CLASS = "mod_forum-discussionlist-loading-bar bg-pulse-grey";
function LoadingState({ count = DEFAULT_ROW_COUNT, delay = DEFAULT_DELAY_MS }) {
  const [isVisible, setIsVisible] = useState(delay <= 0);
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
  if (!isVisible) {
    return null;
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussionlist-loading", role: "status", children: [
    /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: /* @__PURE__ */ jsxDEV(String, { identifier: "loadingdiscussions", component: "mod_forum" }, void 0, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 76,
      columnNumber: 17
    }, this) }, void 0, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 75,
      columnNumber: 13
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussionlist-loading-header", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsxDEV("div", { className: `${BAR_CLASS} mod_forum-discussionlist-loading-header-main` }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 79,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: `${BAR_CLASS} mod_forum-discussionlist-loading-header-column` }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 80,
        columnNumber: 17
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: `${BAR_CLASS} mod_forum-discussionlist-loading-header-column` }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
        lineNumber: 81,
        columnNumber: 17
      }, this)
    ] }, void 0, true, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 78,
      columnNumber: 13
    }, this),
    Array.from({ length: count }, (_, index) => /* @__PURE__ */ jsxDEV(DiscussionCardSkeleton, {}, index, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
      lineNumber: 84,
      columnNumber: 17
    }, this))
  ] }, void 0, true, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/LoadingState.tsx",
    lineNumber: 74,
    columnNumber: 9
  }, this);
}
__name(LoadingState, "LoadingState");
export {
  LoadingState as default
};
//# sourceMappingURL=LoadingState.dev.js.map
