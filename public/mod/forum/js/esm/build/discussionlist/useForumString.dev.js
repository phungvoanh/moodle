var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
/**
 * Load a mod_forum language string for the discussion list states.
 *
 * view.php preloads the strings of the states, so they are available even when the network is down.
 * A string that still cannot be loaded stays empty instead of breaking the list.
 *
 * @module     mod_forum/discussionlist/useForumString
 * @copyright  2026 Phung Vo Anh <phung.voanh@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useEffect, useState } from "react";
import { getString } from "@moodle/lms/core/stringUtils";
const useForumString = /* @__PURE__ */ __name((identifier) => {
  const [loaded, setLoaded] = useState(null);
  useEffect(() => {
    if (identifier === void 0) {
      return void 0;
    }
    let cancelled = false;
    const load = /* @__PURE__ */ __name(async () => {
      try {
        const text = await getString(identifier, "mod_forum");
        if (!cancelled) {
          setLoaded({ identifier, text });
        }
      } catch {
      }
    }, "load");
    void load();
    return () => {
      cancelled = true;
    };
  }, [identifier]);
  return loaded !== null && loaded.identifier === identifier ? loaded.text : "";
}, "useForumString");
export {
  useForumString
};
//# sourceMappingURL=useForumString.dev.js.map
