import { wrappingInputRule } from "@tiptap/core";
import { Document } from "@tiptap/extension-document";
import { HardBreak } from "@tiptap/extension-hard-break";
import {
  BulletList,
  ListItem,
  ListKeymap,
  OrderedList,
} from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";

import { NUMBERED_LIST_SHORTCUT } from "#/features/resume-form/constants";
import { OneLinePerBlock } from "#/features/resume-form/fields/rich-text/one-line-per-block";
import { BULLET_LIST_NODE } from "#/features/resume-form/fields/rich-text/rich-text-doc";

const LIST_KEYMAP_PRIORITY = 101;

const ListDocument = Document.extend({ content: BULLET_LIST_NODE });

const PlainBulletList = BulletList.extend({
  addKeyboardShortcuts() {
    return {};
  },
  addInputRules() {
    return [];
  },
});

const TextBulletList = BulletList.extend({
  addKeyboardShortcuts() {
    return {};
  },
});

const TextOrderedList = OrderedList.extend({
  addKeyboardShortcuts() {
    return {};
  },
  addInputRules() {
    return [
      wrappingInputRule({
        find: NUMBERED_LIST_SHORTCUT,
        type: this.type,
        getAttributes: { start: 1 },
      }),
    ];
  },
});

const SingleParagraphItem = ListItem.extend({
  content: "paragraph",
  addKeyboardShortcuts() {
    return {};
  },
});

const FlatListItem = ListItem.extend({ content: "paragraph+" });

const FirstListKeymap = ListKeymap.extend({ priority: LIST_KEYMAP_PRIORITY });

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
  TextBulletList,
  TextOrderedList,
  FlatListItem,
  FirstListKeymap,
  OneLinePerBlock,
];
