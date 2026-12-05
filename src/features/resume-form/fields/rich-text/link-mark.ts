import { Mark, mergeAttributes } from "@tiptap/core";

import { ALLOWED_LINK } from "#/features/resume/constants";

export const LINK_MARK = "link";

const LINK_REL = "noopener noreferrer nofollow";

export const LinkMark = Mark.create({
  name: LINK_MARK,
  inclusive: false,
  addAttributes() {
    return { href: { default: null } };
  },
  parseHTML() {
    return [
      {
        tag: "a[href]",
        getAttrs: (element) => {
          const href = element.getAttribute("href");
          return href !== null && ALLOWED_LINK.test(href) ? { href } : false;
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ["a", mergeAttributes(HTMLAttributes, { rel: LINK_REL }), 0];
  },
});
