import type { JSONContent } from "@tiptap/core";
import type { Fragment, Node as ProseMirrorNode } from "@tiptap/pm/model";

import { LINK_MARK } from "#/features/resume-form/fields/rich-text/link-mark";
import {
  BULLET_MARKER,
  HARD_BREAK,
  NUMBER_SUFFIX,
} from "#/features/resume/constants";
import {
  parseInline,
  serializeInline,
} from "#/features/resume/inline-markdown";
import {
  escapeListMarker,
  parseBlocks,
} from "#/features/resume/markdown-blocks";
import type { RichText, TextRun } from "#/features/resume/rich-text";

export const BOLD_MARK = "bold";
export const ITALIC_MARK = "italic";
export const BULLET_LIST_NODE = "bulletList";
export const ORDERED_LIST_NODE = "orderedList";
export const LIST_ITEM_NODE = "listItem";
const DOC_NODE = "doc";
const PARAGRAPH_NODE = "paragraph";
export const HARD_BREAK_NODE = "hardBreak";
const ITEM_BREAK = " ";

function runMarks(run: TextRun): JSONContent["marks"] {
  const marks: NonNullable<JSONContent["marks"]> = [];
  if (run.bold) {
    marks.push({ type: BOLD_MARK });
  }
  if (run.italic) {
    marks.push({ type: ITALIC_MARK });
  }
  if (run.href !== undefined) {
    marks.push({ type: LINK_MARK, attrs: { href: run.href } });
  }
  return marks;
}

function richParagraph(text: RichText): JSONContent {
  const content: JSONContent[] = [];
  for (const run of text) {
    const marks = runMarks(run);
    run.text.split(HARD_BREAK).forEach((part, index) => {
      if (index > 0) {
        content.push({ type: "text", text: ITEM_BREAK, marks });
      }
      if (part) {
        content.push({ type: "text", text: part, marks });
      }
    });
  }
  return { type: PARAGRAPH_NODE, content };
}

function richLines(text: RichText): JSONContent[] {
  const lines: RichText[] = [[]];
  for (const run of text) {
    run.text.split(HARD_BREAK).forEach((part, index) => {
      if (index > 0) {
        lines.push([]);
      }
      if (part) {
        lines.at(-1)?.push({ ...run, text: part });
      }
    });
  }
  return lines.map((line) => richParagraph(line));
}

function listItems(items: readonly RichText[]): JSONContent[] {
  return items.map((item) => ({
    type: LIST_ITEM_NODE,
    content: [richParagraph(item)],
  }));
}

export function markdownDoc(markdown: string): JSONContent {
  const content = parseBlocks(markdown).flatMap((block): JSONContent[] => {
    if (block.kind === "paragraph") {
      return richLines(block.text);
    }
    if (block.kind === "bullets") {
      return [{ type: BULLET_LIST_NODE, content: listItems(block.items) }];
    }
    return [
      {
        type: ORDERED_LIST_NODE,
        attrs: { start: block.start },
        content: listItems(block.items),
      },
    ];
  });
  return {
    type: DOC_NODE,
    content: content.length > 0 ? content : [richParagraph([])],
  };
}

export function listDoc(items: readonly string[]): JSONContent {
  const lines = items.length > 0 ? items : [""];
  return {
    type: DOC_NODE,
    content: [
      {
        type: BULLET_LIST_NODE,
        content: listItems(lines.map((item) => parseInline(item))),
      },
    ],
  };
}

function inlineRuns(block: ProseMirrorNode): TextRun[] {
  const runs: TextRun[] = [];
  block.forEach((node) => {
    if (node.type.name === HARD_BREAK_NODE) {
      runs.push({ text: HARD_BREAK });
      return;
    }
    if (!node.isText) {
      return;
    }
    const run: TextRun = { text: node.text ?? "" };
    for (const mark of node.marks) {
      if (mark.type.name === BOLD_MARK) {
        run.bold = true;
      } else if (mark.type.name === ITALIC_MARK) {
        run.italic = true;
      } else if (mark.type.name === LINK_MARK) {
        const href: unknown = mark.attrs.href;
        if (typeof href === "string") {
          run.href = href;
        }
      }
    }
    runs.push(run);
  });
  return runs;
}

export function blockMarkdown(block: ProseMirrorNode): string {
  return serializeInline(inlineRuns(block));
}

export function blockLines(content: Fragment): string[] {
  const lines: string[] = [];
  content.descendants((node) => {
    if (!node.isTextblock) {
      return true;
    }
    lines.push(blockMarkdown(node));
    return false;
  });
  return lines;
}

function itemTexts(list: ProseMirrorNode): string[] {
  return blockLines(list.content)
    .map((line) => line.split(HARD_BREAK).join(ITEM_BREAK))
    .filter((line) => line.trim() !== "");
}

function listStart(list: ProseMirrorNode): number {
  const start: unknown = list.attrs.start;
  return typeof start === "number" ? start : 1;
}

function nodeLines(node: ProseMirrorNode): string[] {
  switch (node.type.name) {
    case BULLET_LIST_NODE:
      return itemTexts(node).map((item) => `${BULLET_MARKER}${item}`);
    case ORDERED_LIST_NODE: {
      const start = listStart(node);
      return itemTexts(node).map(
        (item, index) => `${start + index}${NUMBER_SUFFIX}${item}`,
      );
    }
    default:
      return blockMarkdown(node).split(HARD_BREAK).map(escapeListMarker);
  }
}

export function docMarkdown(doc: ProseMirrorNode): string {
  const lines: string[] = [];
  doc.forEach((node) => {
    lines.push(...nodeLines(node));
  });
  return lines.join(HARD_BREAK);
}

export function docItems(doc: ProseMirrorNode): string[] {
  return blockLines(doc.content);
}
