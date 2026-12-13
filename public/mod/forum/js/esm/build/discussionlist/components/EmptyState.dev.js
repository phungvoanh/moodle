var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Empty state of the forum discussion list.
 *
 * Follows the empty state design: an info alert telling the user there are no discussion topics yet.
 *
 * @module     mod_forum/discussionlist/components/EmptyState
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { Alert } from "@moodlehq/design-system";
import { getString } from "@moodle/lms/core/stringUtils";
function EmptyState({ message }) {
  const [defaultMessage, setDefaultMessage] = useState("");
  useEffect(() => {
    let cancelled = false;
    if (message === void 0) {
      void getString("nodiscussions", "mod_forum").then((text2) => {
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
  return /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussionlist-empty", children: /* @__PURE__ */ jsxDEV(Alert, { type: "info", message: text, isDismissible: false }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/EmptyState.tsx",
    lineNumber: 66,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/EmptyState.tsx",
    lineNumber: 65,
    columnNumber: 9
  }, this);
}
__name(EmptyState, "EmptyState");
export {
  EmptyState as default
};
//# sourceMappingURL=EmptyState.dev.js.map
