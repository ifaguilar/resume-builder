import { Document } from "@tiptap/extension-document";
import { HardBreak } from "@tiptap/extension-hard-break";
import {
  BulletList,
  ListItem,
  ListKeymap,
  OrderedList,
} from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";

import { BULLET_LIST_NODE } from "#/features/resume-form/fields/rich-text/rich-text-doc";

const ListDocument = Document.extend({ content: BULLET_LIST_NODE });

const PlainBulletList = BulletList.extend({
  addKeyboardShortcuts() {
    return {};
  },
  addInputRules() {
    return [];
  },
});

const PlainOrderedList = OrderedList.extend({
  addKeyboardShortcuts() {
    return {};
  },
  addInputRules() {
    return [];
  },
});

const SingleParagraphItem = ListItem.extend({
  content: "paragraph",
  addKeyboardShortcuts() {
    return {};
  },
});

export const BULLET_LIST_NODES = [
  ListDocument,
  Paragraph,
  PlainBulletList,
  SingleParagraphItem,
];

export const TEXT_NODES = [
  Document,
  Paragraph,
  HardBreak,
  PlainBulletList,
  PlainOrderedList,
  SingleParagraphItem,
  ListKeymap,
];
