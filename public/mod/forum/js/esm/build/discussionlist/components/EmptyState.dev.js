var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Empty state of the forum discussion list.
 *
 * Follows the empty state design: an info alert telling the user the forum has no discussions yet, in the words of
 * the forum type.
 *
 * @module     mod_forum/discussionlist/components/EmptyState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import StateAlert from "@moodle/lms/mod_forum/discussionlist/components/StateAlert";
const TYPE_STRINGS = {
  news: "nonews",
  qanda: "noquestions"
};
function EmptyState({ type = "general", message }) {
  return /* @__PURE__ */ jsxDEV(
    StateAlert,
    {
      type: "info",
      identifier: TYPE_STRINGS[type] ?? "nodiscussions",
      message,
      className: "mod_forum-discussionlist-empty"
    },
    void 0,
    false,
    {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/EmptyState.tsx",
      lineNumber: 50,
      columnNumber: 9
    },
    this
  );
}
__name(EmptyState, "EmptyState");
export {
  EmptyState as default
};
//# sourceMappingURL=EmptyState.dev.js.map
