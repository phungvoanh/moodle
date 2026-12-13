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
import { useEffect, useState } from "react";
import { Alert } from "@moodlehq/design-system";
import { getString } from "@moodle/lms/core/stringUtils";
function ErrorState({ message }) {
  const [defaultMessage, setDefaultMessage] = useState("");
  useEffect(() => {
    let cancelled = false;
    if (message === void 0) {
      void getString("discussionsloaderror", "mod_forum").then((text2) => {
        if (!cancelled) {
          setDefaultMessage(text2);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [message]);
  const text = message ?? defaultMessage;
  if (text === "") {
    return null;
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussionlist-error", children: /* @__PURE__ */ jsxDEV(Alert, { type: "danger", message: text, isDismissible: false }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/ErrorState.tsx",
    lineNumber: 66,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/ErrorState.tsx",
    lineNumber: 65,
    columnNumber: 9
  }, this);
}
__name(ErrorState, "ErrorState");
export {
  ErrorState as default
};
//# sourceMappingURL=ErrorState.dev.js.map
