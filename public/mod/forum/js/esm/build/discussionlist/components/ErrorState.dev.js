var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Error state of the forum discussion list.
 *
 * Follows the error state design: a danger alert telling the user the discussions could not be loaded.
 *
 * @module     mod_forum/discussionlist/components/ErrorState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import StateAlert from "@moodle/lms/mod_forum/discussionlist/components/StateAlert";
function ErrorState({ message }) {
  return /* @__PURE__ */ jsxDEV(
    StateAlert,
    {
      type: "danger",
      identifier: "discussionsloaderror",
      message,
      className: "mod_forum-discussionlist-error"
    },
    void 0,
    false,
    {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/ErrorState.tsx",
      lineNumber: 41,
      columnNumber: 9
    },
    this
  );
}
__name(ErrorState, "ErrorState");
export {
  ErrorState as default
};
//# sourceMappingURL=ErrorState.dev.js.map
