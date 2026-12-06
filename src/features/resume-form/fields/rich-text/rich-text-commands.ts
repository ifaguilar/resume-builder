import { getMarkRange } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import type { EditorState, Transaction } from "@tiptap/pm/state";
import { canJoin } from "@tiptap/pm/transform";

import { LINK_MARK } from "#/features/resume-form/fields/rich-text/link-mark";
import {
  HARD_BREAK_NODE,
  LIST_ITEM_NODE,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import {
  caretWord,
  wordRange,
} from "#/features/resume-form/fields/rich-text/word-range";
import { HARD_BREAK } from "#/features/resume/constants";
import { getLocale } from "#/paraglide/runtime.js";

export type EditorRange = { from: number; to: number };

export type EmphasisTarget = { range: EditorRange; caret?: number };

function blockText(block: ProseMirrorNode): string {
  return block.textBetween(0, block.content.size, undefined, HARD_BREAK);
}

export function wordSelection(
  state: EditorState,
  locale?: string,
): EditorRange {
  const { $from, $to, from, to } = state.selection;
  if ($from.parent !== $to.parent) {
    return { from, to };
  }
  const range = wordRange(
    blockText($from.parent),
    { start: $from.parentOffset, end: $to.parentOffset },
    locale,
  );
  const offset = $from.start();
  return { from: offset + range.start, to: offset + range.end };
}

export function emphasisTarget(
  state: EditorState,
  locale?: string,
): EmphasisTarget | undefined {
  const { empty, $from, from } = state.selection;
  if (!empty) {
    return { range: wordSelection(state, locale) };
  }
  const word = caretWord(blockText($from.parent), $from.parentOffset, locale);
  if (!word) {
    return undefined;
  }
  const offset = $from.start();
  return {
    range: { from: offset + word.start, to: offset + word.end },
    caret: from,
  };
}

export function toggleEmphasis(
  editor: Editor,
  mark: "bold" | "italic",
): boolean {
  const target = emphasisTarget(editor.state, getLocale());
  const chain = editor.chain().focus();
  if (!target) {
    return chain.toggleMark(mark).run();
  }
  const toggled = chain.setTextSelection(target.range).toggleMark(mark);
  return (
    target.caret === undefined
      ? toggled
      : toggled.setTextSelection(target.caret)
  ).run();
}

export function currentHref(editor: Editor): string | undefined {
  const href: unknown = editor.getAttributes(LINK_MARK).href;
  return typeof href === "string" ? href : undefined;
}

export function linkRange(editor: Editor): EditorRange {
  const type = editor.schema.marks[LINK_MARK];
  const range = type
    ? getMarkRange(editor.state.selection.$from, type)
    : undefined;
  return range ?? wordSelection(editor.state, getLocale());
}

export function applyLink(
  editor: Editor,
  range: EditorRange,
  href: string,
): boolean {
  const chain = editor.chain().focus();
  if (range.from === range.to) {
    return chain
      .setTextSelection(range.from)
      .insertContent({
        type: "text",
        text: href,
        marks: [{ type: LINK_MARK, attrs: { href } }],
      })
      .run();
  }
  return chain
    .setTextSelection(range)
    .setMark(LINK_MARK, { href })
    .setTextSelection(range.to)
    .run();
}

export type ListKind = "bulletList" | "orderedList";

const BLOCK_DEPTH = 1;
const ITEM_EDGES = 2;

function inList(editor: Editor): boolean {
  return editor.isActive(LIST_ITEM_NODE);
}

export function textEnter(editor: Editor): boolean {
  if (!inList(editor)) {
    return editor.commands.setHardBreak();
  }
  if (editor.state.selection.$from.parent.content.size === 0) {
    return editor.commands.liftListItem(LIST_ITEM_NODE);
  }
  return editor.commands.splitListItem(LIST_ITEM_NODE);
}

function splitLineBreaks(tr: Transaction): void {
  const { $from, $to, from, to } = tr.selection;
  if ($from.depth !== BLOCK_DEPTH || $to.depth !== BLOCK_DEPTH) {
    return;
  }
  const breaks: number[] = [];
  tr.doc.nodesBetween($from.before(), $to.after(), (node, position) => {
    if (node.type.name === HARD_BREAK_NODE) {
      breaks.push(position);
    }
  });
  for (const position of breaks.toReversed()) {
    tr.delete(position, position + 1).split(position);
  }
  tr.setSelection(
    TextSelection.create(tr.doc, tr.mapping.map(from), tr.mapping.map(to)),
  );
}

function joinListAt(tr: Transaction, position: number, kind: ListKind) {
  const $position = tr.doc.resolve(position);
  if (
    $position.nodeBefore?.type.name === kind &&
    $position.nodeAfter?.type.name === kind &&
    canJoin(tr.doc, position)
  ) {
    tr.join(position);
  }
}

function wrapLines(tr: Transaction, kind: ListKind): boolean {
  const { $from, $to, from, to } = tr.selection;
  const range = $from.blockRange($to);
  const { nodes } = tr.doc.type.schema;
  const listType = nodes[kind];
  const itemType = nodes[LIST_ITEM_NODE];
  if (!range || range.depth !== 0 || !listType || !itemType) {
    return false;
  }
  const lines: ProseMirrorNode[] = [];
  for (let index = range.startIndex; index < range.endIndex; index += 1) {
    lines.push(range.parent.child(index));
  }
  if (!lines.every((line) => line.isTextblock)) {
    return false;
  }
  const list = listType.create(
    null,
    lines.map((line) => itemType.create(null, line)),
  );
  const shift = (index: number) => ITEM_EDGES * (index - range.startIndex + 1);
  tr.replaceWith(range.start, range.end, list);
  tr.setSelection(
    TextSelection.create(
      tr.doc,
      from + shift($from.index(0)),
      to + shift($to.index(0)),
    ),
  );
  joinListAt(tr, range.start + list.nodeSize, kind);
  joinListAt(tr, range.start, kind);
  return true;
}

export function wrapSelectedLines(tr: Transaction, kind: ListKind): boolean {
  splitLineBreaks(tr);
  return wrapLines(tr, kind);
}

export function toggleList(editor: Editor, kind: ListKind): boolean {
  let wrapped = false;
  return editor
    .chain()
    .focus()
    .command(({ tr }) => {
      wrapped = wrapSelectedLines(tr, kind);
      return true;
    })
    .command(
      ({ commands }) => wrapped || commands.toggleList(kind, LIST_ITEM_NODE),
    )
    .run();
}

export function removeLink(editor: Editor, range: EditorRange): boolean {
  return editor
    .chain()
    .focus()
    .setTextSelection(range)
    .unsetMark(LINK_MARK)
    .setTextSelection(range.to)
    .run();
}
