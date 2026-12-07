import { getSchema } from "@tiptap/core";
import { Bold } from "@tiptap/extension-bold";
import { Italic } from "@tiptap/extension-italic";
import { Text } from "@tiptap/extension-text";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { describe, expect, it } from "vitest";

import { emphasisTarget } from "#/features/resume-form/fields/rich-text/rich-text-commands";
import { TEXT_NODES } from "#/features/resume-form/fields/rich-text/rich-text-nodes";

const schema = getSchema([...TEXT_NODES, Text, Bold, Italic]);
const LINE = "Recent graduate who builds accessible web interfaces";
const SECOND_LINE = "Shipped a PWA";
const PARAGRAPH_START = 1;
const PARAGRAPH_GAP = 2;

function paragraph(...lines: string[]): ProseMirrorNode {
  const content = lines.flatMap((line, index) =>
    index > 0
      ? [schema.node("hardBreak"), schema.text(line)]
      : schema.text(line),
  );
  return schema.node("doc", null, [schema.node("paragraph", null, content)]);
}

function stateAt(doc: ProseMirrorNode, from: number, to = from): EditorState {
  return EditorState.create({
    doc,
    selection: TextSelection.create(doc, from, to),
  });
}

function textOf(doc: ProseMirrorNode, from: number, to: number): string {
  return doc.textBetween(from, to);
}

describe("emphasisTarget", () => {
  const doc = paragraph(LINE);
  const wordStart = PARAGRAPH_START + LINE.indexOf("accessible");
  const wordEnd = wordStart + "accessible".length;

  it("leaves a caret at the end of a word to the next typed text", () => {
    expect(emphasisTarget(stateAt(doc, wordEnd), "en")).toBeUndefined();
  });

  it("leaves a caret at the start of a word to the next typed text", () => {
    expect(emphasisTarget(stateAt(doc, wordStart), "en")).toBeUndefined();
  });

  it("targets the word around a caret and keeps the caret", () => {
    const caret = wordStart + "acce".length;
    const target = emphasisTarget(stateAt(doc, caret), "en");
    expect(target?.caret).toBe(caret);
    expect(target && textOf(doc, target.range.from, target.range.to)).toBe(
      "accessible",
    );
  });

  it("widens a partial selection to whole words", () => {
    const target = emphasisTarget(
      stateAt(doc, wordStart + 2, wordEnd + 2),
      "en",
    );
    expect(target?.caret).toBeUndefined();
    expect(target && textOf(doc, target.range.from, target.range.to)).toBe(
      "accessible web",
    );
  });

  it("finds the word on a line after a hard break", () => {
    const twoLines = paragraph(LINE, SECOND_LINE);
    const secondLineStart = PARAGRAPH_START + LINE.length + 1;
    const caret = secondLineStart + "Shipped a P".length;
    const target = emphasisTarget(stateAt(twoLines, caret), "en");
    expect(target && textOf(twoLines, target.range.from, target.range.to)).toBe(
      "PWA",
    );
  });

  it("finds the word on a line in its own paragraph", () => {
    const twoParagraphs = schema.node("doc", null, [
      schema.node("paragraph", null, schema.text(LINE)),
      schema.node("paragraph", null, schema.text(SECOND_LINE)),
    ]);
    const secondLineStart = PARAGRAPH_START + LINE.length + PARAGRAPH_GAP;
    const caret = secondLineStart + "Shipped a P".length;
    const target = emphasisTarget(stateAt(twoParagraphs, caret), "en");
    expect(
      target && textOf(twoParagraphs, target.range.from, target.range.to),
    ).toBe("PWA");
  });
});
