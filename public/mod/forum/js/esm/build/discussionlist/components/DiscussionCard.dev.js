var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
import { jsxDEV } from "react/jsx-dev-runtime";
/**
 * A single discussion in the forum discussion list.
 *
 * @module     mod_forum/discussionlist/components/DiscussionCard
 * @copyright  2026 Muhammad Arnaldo <muhammad.arnaldo@moodle.com>
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
import { useId } from "react";
import { Avatar } from "@moodlehq/design-system";
import String from "@moodle/lms/core/String";
import { Card } from "@moodle/lms/mod_forum/local/mds/Card";
import DiscussionBadges, { isTimedHidden } from "@moodle/lms/mod_forum/discussionlist/components/DiscussionBadges";
import DiscussionUnread from "@moodle/lms/mod_forum/discussionlist/components/DiscussionUnread";
const pageLang = /* @__PURE__ */ __name(() => document.documentElement.lang === "" ? void 0 : document.documentElement.lang, "pageLang");
const formatDate = /* @__PURE__ */ __name((timestamp) => {
  const date = new Date(timestamp * 1e3);
  const lang = pageLang();
  const options = { day: "numeric", month: "short", year: "numeric" };
  if (lang === void 0 || lang.toLowerCase().startsWith("en")) {
    const parts = new Intl.DateTimeFormat("en-US", options).formatToParts(date);
    const part = /* @__PURE__ */ __name((type) => parts.find((item) => item.type === type)?.value ?? "", "part");
    return { text: `${part("day")} ${part("month")} ${part("year")}`, iso: date.toISOString() };
  }
  return { text: new Intl.DateTimeFormat(lang, options).format(date), iso: date.toISOString() };
}, "formatDate");
function DiscussionCard({ summary, tracked }) {
  const titleId = useId();
  const { discussion, firstpostauthor } = summary;
  const created = formatDate(discussion.times.created ?? discussion.times.start);
  const formattedReplies = new Intl.NumberFormat(pageLang()).format(summary.replies);
  const classes = ["mod_forum-discussioncard"];
  if (isTimedHidden(discussion)) {
    classes.push("mod_forum-discussioncard-timedhidden");
  }
  return /* @__PURE__ */ jsxDEV("article", { className: classes.join(" "), "aria-labelledby": titleId, children: /* @__PURE__ */ jsxDEV(Card, { children: [
    /* @__PURE__ */ jsxDEV(DiscussionBadges, { discussion }, void 0, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
      lineNumber: 95,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("h2", { className: "mod_forum-discussioncard-title", children: /* @__PURE__ */ jsxDEV(
      "a",
      {
        id: titleId,
        className: "stretched-link",
        href: discussion.urls.view,
        dangerouslySetInnerHTML: { __html: discussion.name }
      },
      void 0,
      false,
      {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 98,
        columnNumber: 21
      },
      this
    ) }, void 0, false, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
      lineNumber: 96,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussioncard-author", children: [
      /* @__PURE__ */ jsxDEV(
        Avatar,
        {
          size: "sm",
          alt: "",
          imageSrc: firstpostauthor.urls.profileimage ?? void 0,
          initials: firstpostauthor.initials ?? void 0
        },
        void 0,
        false,
        {
          fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
          lineNumber: 106,
          columnNumber: 21
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("span", { className: "visually-hidden", children: /* @__PURE__ */ jsxDEV(String, { identifier: "startedby", component: "mod_forum" }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 112,
        columnNumber: 55
      }, this) }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 112,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("span", { children: firstpostauthor.fullname }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 113,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("span", { "aria-hidden": "true", children: "-" }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 114,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("time", { dateTime: created.iso, children: created.text }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 115,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
      lineNumber: 105,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mod_forum-discussioncard-footer", children: [
      /* @__PURE__ */ jsxDEV("span", { children: /* @__PURE__ */ jsxDEV(
        String,
        {
          identifier: summary.replies === 1 ? "replycountone" : "replycountmany",
          component: "mod_forum",
          params: formattedReplies
        },
        void 0,
        false,
        {
          fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
          lineNumber: 119,
          columnNumber: 25
        },
        this
      ) }, void 0, false, {
        fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
        lineNumber: 118,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV(
        DiscussionUnread,
        {
          unread: summary.unread,
          tracked,
          href: discussion.urls.viewfirstunread ?? discussion.urls.view
        },
        void 0,
        false,
        {
          fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
          lineNumber: 125,
          columnNumber: 21
        },
        this
      )
    ] }, void 0, true, {
      fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
      lineNumber: 117,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
    lineNumber: 94,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "public/mod/forum/js/esm/src/discussionlist/components/DiscussionCard.tsx",
    lineNumber: 93,
    columnNumber: 9
  }, this);
}
__name(DiscussionCard, "DiscussionCard");
export {
  DiscussionCard as default
};
//# sourceMappingURL=DiscussionCard.dev.js.map
