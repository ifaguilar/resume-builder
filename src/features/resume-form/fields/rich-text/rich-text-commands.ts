import { getMarkRange } from "@tiptap/core";
import type { Editor } from "@tiptap/core";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import type { EditorState } from "@tiptap/pm/state";

import { LINK_MARK } from "#/features/resume-form/fields/rich-text/link-mark";
import { LIST_ITEM_NODE } from "#/features/resume-form/fields/rich-text/rich-text-doc";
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

export function toggleList(editor: Editor, kind: ListKind): boolean {
  return editor.chain().focus().toggleList(kind, LIST_ITEM_NODE).run();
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
