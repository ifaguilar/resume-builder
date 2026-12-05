import type { Editor } from "@tiptap/core";
import type { Node as ProseMirrorNode, Slice } from "@tiptap/pm/model";
import { TextSelection } from "@tiptap/pm/state";
import type { EditorView } from "@tiptap/pm/view";

import {
  pasteBullets,
  toBulletLines,
} from "#/features/resume-form/fields/bullet-list";
import {
  LIST_ITEM_NODE,
  blockLines,
  blockMarkdown,
  docItems,
  listDoc,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import { HARD_BREAK } from "#/features/resume/constants";

const LIST_DEPTH = 1;
const ITEM_DEPTH = 2;
const ITEM_CONTENT_OFFSET = 2;

function itemEnd(doc: ProseMirrorNode, index: number): number {
  const list = doc.firstChild;
  if (!list || index >= list.childCount) {
    return doc.content.size;
  }
  let position = 1;
  for (let current = 0; current < index; current += 1) {
    position += list.child(current).nodeSize;
  }
  const paragraph = list.child(index).firstChild;
  return position + ITEM_CONTENT_OFFSET + (paragraph?.content.size ?? 0);
}

export function activeItem(editor: Editor): number {
  const { $from } = editor.state.selection;
  return $from.depth > LIST_DEPTH ? $from.index(LIST_DEPTH) : 0;
}

export function splitItem(editor: Editor): boolean {
  const { $from } = editor.state.selection;
  if ($from.parent.content.size === 0) {
    return true;
  }
  return editor.commands.splitListItem(LIST_ITEM_NODE);
}

export function joinWithPrevious(editor: Editor): boolean {
  const { state, view } = editor;
  const { $from, empty } = state.selection;
  if (!empty || $from.parentOffset !== 0 || $from.depth <= ITEM_DEPTH) {
    return false;
  }
  if ($from.index(LIST_DEPTH) > 0) {
    view.dispatch(
      state.tr
        .delete($from.before(ITEM_DEPTH) - ITEM_CONTENT_OFFSET, $from.pos)
        .scrollIntoView(),
    );
  }
  return true;
}

export function joinWithNext(editor: Editor): boolean {
  const { state, view } = editor;
  const { $to, empty } = state.selection;
  if (
    !empty ||
    $to.depth <= ITEM_DEPTH ||
    $to.parentOffset !== $to.parent.content.size
  ) {
    return false;
  }
  if ($to.index(LIST_DEPTH) < $to.node(LIST_DEPTH).childCount - 1) {
    view.dispatch(
      state.tr
        .delete($to.pos, $to.after(ITEM_DEPTH) + ITEM_CONTENT_OFFSET)
        .scrollIntoView(),
    );
  }
  return true;
}

export function pasteItems(view: EditorView, slice: Slice): boolean {
  const lines = toBulletLines(blockLines(slice.content).join(HARD_BREAK));
  const { state } = view;
  const { $from, $to } = state.selection;
  if (lines.length <= 1 || $from.parent !== $to.parent) {
    return false;
  }
  const paragraph = $from.parent;
  const index = $from.depth > LIST_DEPTH ? $from.index(LIST_DEPTH) : 0;
  const result = pasteBullets(
    docItems(state.doc),
    index,
    {
      before: blockMarkdown(paragraph.cut(0, $from.parentOffset)),
      after: blockMarkdown(paragraph.cut($to.parentOffset)),
    },
    lines,
  );
  const doc = state.schema.nodeFromJSON(listDoc(result.items));
  const tr = state.tr.replaceWith(0, state.doc.content.size, doc.content);
  tr.setSelection(
    TextSelection.create(tr.doc, itemEnd(tr.doc, result.lastIndex)),
  );
  view.dispatch(tr.scrollIntoView());
  return true;
}
