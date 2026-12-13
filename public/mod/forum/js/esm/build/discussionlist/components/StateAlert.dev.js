var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * Alert shared by the empty and error states of the forum discussion list.
 *
 * It shows a given message, or else a mod_forum string, and cannot be dismissed.
 *
 * @module     mod_forum/discussionlist/components/StateAlert
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { Alert } from "@moodlehq/design-system";
import { useForumString } from "@moodle/lms/mod_forum/discussionlist/useForumString";
function StateAlert({ type, identifier, message, className }) {
  const defaultMessage = useForumString(message === void 0 ? identifier : void 0);
  const text = message ?? defaultMessage;
  if (text === "") {
    return null;
  }
  return /* @__PURE__ */ jsxDEV(Alert, { type, message: text, isDismissible: false, className }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/StateAlert.tsx",
    lineNumber: 53,
    columnNumber: 12
  }, this);
}
__name(StateAlert, "StateAlert");
export {
  StateAlert as default
};
//# sourceMappingURL=StateAlert.dev.js.map
