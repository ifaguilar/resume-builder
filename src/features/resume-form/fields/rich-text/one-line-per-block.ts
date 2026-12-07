import { Extension } from "@tiptap/core";
import { Plugin } from "@tiptap/pm/state";
import type { EditorState, Transaction } from "@tiptap/pm/state";
import { canSplit } from "@tiptap/pm/transform";

import {
  HARD_BREAK_NODE,
  LIST_ITEM_NODE,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";

type Split = { position: number; depth: number; dropBreak: boolean };

const BLOCK = 1;
const BLOCK_IN_ITEM = 2;

function findSplits(state: EditorState): Split[] {
  const splits: Split[] = [];
  state.doc.descendants((node, position, parent, index) => {
    if (node.type.name === HARD_BREAK_NODE) {
      const inItem =
        state.doc.resolve(position).node(-1).type.name === LIST_ITEM_NODE;
      splits.push({
        position,
        depth: inItem ? BLOCK_IN_ITEM : BLOCK,
        dropBreak: true,
      });
      return false;
    }
    if (parent?.type.name === LIST_ITEM_NODE && index > 0) {
      splits.push({ position, depth: BLOCK, dropBreak: false });
    }
    return true;
  });
  return splits.toSorted((a, b) => b.position - a.position);
}

export function splitLines(state: EditorState): Transaction | null {
  const splits = findSplits(state);
  if (splits.length === 0) {
    return null;
  }
  const { tr } = state;
  for (const { position, depth, dropBreak } of splits) {
    if (dropBreak) {
      tr.delete(position, position + 1);
    }
    if (canSplit(tr.doc, position, depth)) {
      tr.split(position, depth);
    }
  }
  return tr.docChanged ? tr : null;
}

export const OneLinePerBlock = Extension.create({
  name: "oneLinePerBlock",
  addProseMirrorPlugins() {
    return [
      new Plugin({
        appendTransaction: (transactions, _oldState, state) =>
          transactions.some((transaction) => transaction.docChanged)
            ? splitLines(state)
            : null,
      }),
    ];
  },
});
