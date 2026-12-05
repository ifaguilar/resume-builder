import { getSchema } from "@tiptap/core";
import { Bold } from "@tiptap/extension-bold";
import { Italic } from "@tiptap/extension-italic";
import { Text } from "@tiptap/extension-text";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { describe, expect, it } from "vitest";

import { LinkMark } from "#/features/resume-form/fields/rich-text/link-mark";
import { wrapSelectedLines } from "#/features/resume-form/fields/rich-text/rich-text-commands";
import type { ListKind } from "#/features/resume-form/fields/rich-text/rich-text-commands";
import {
  blockLines,
  docItems,
  docMarkdown,
  listDoc,
  markdownDoc,
} from "#/features/resume-form/fields/rich-text/rich-text-doc";
import {
  BULLET_LIST_NODES,
  TEXT_NODES,
} from "#/features/resume-form/fields/rich-text/rich-text-nodes";

const MARKS = [Text, Bold, Italic, LinkMark];
const listSchema = getSchema([...BULLET_LIST_NODES, ...MARKS]);
const textSchema = getSchema([...TEXT_NODES, ...MARKS]);

function listItems(items: readonly string[]): string[] {
  return docItems(listSchema.nodeFromJSON(listDoc(items)));
}

describe("bullet list document", () => {
  it("keeps each bullet as typed", () => {
    const items = [
      "Cut **costs** by *half*",
      "Shipped [the app](https://example.com)",
      "Ran `SELECT * FROM users` and 2*3 tests",
      "***Led*** the team",
    ];
    expect(listItems(items)).toEqual(items);
  });

  it("shows no bullets as one empty bullet", () => {
    expect(listItems([])).toEqual([""]);
  });

  it("keeps empty bullets in place while editing", () => {
    expect(listItems(["First", "", "Third"])).toEqual(["First", "", "Third"]);
  });

  it("turns a line break inside a bullet into a space", () => {
    expect(listItems(["Cut costs\nby half"])).toEqual(["Cut costs by half"]);
  });

  it("finds every line inside a pasted list", () => {
    const doc = listSchema.nodeFromJSON(listDoc(["One", "**Two**"]));
    expect(blockLines(doc.content)).toEqual(["One", "**Two**"]);
  });
});

function textRoundTrip(markdown: string): string {
  return docMarkdown(textSchema.nodeFromJSON(markdownDoc(markdown)));
}

describe("text document", () => {
  it.each([
    "Frontend *developer*\nwho **halved** checkout time",
    "Intro\n- Cut **costs**\n- Hired [two](https://example.com)\nOutro",
    "1. First\n2. Second",
    "4. Four\n5. Five",
    "Plain\n1\\. not a list\n\\- nor this",
    "",
  ])("keeps %j as typed", (markdown) => {
    expect(textRoundTrip(markdown)).toBe(markdown);
  });

  it("writes lists in one style", () => {
    expect(textRoundTrip("* a\n+ b\n7) c")).toBe("- a\n- b\n7. c");
  });

  it("builds list nodes from Markdown lists", () => {
    const doc = textSchema.nodeFromJSON(markdownDoc("Intro\n3. One\n- Two"));
    expect(
      doc.content.content.map((node) => [node.type.name, node.attrs.start]),
    ).toEqual([
      ["paragraph", undefined],
      ["orderedList", 3],
      ["bulletList", undefined],
    ]);
  });
});

function textPosition(doc: ProseMirrorNode, needle: string): number {
  let found = -1;
  doc.descendants((node, position) => {
    const index = node.isText ? (node.text ?? "").indexOf(needle) : -1;
    if (found === -1 && index !== -1) {
      found = position + index;
    }
  });
  return found;
}

function wrapLines(
  markdown: string,
  kind: ListKind,
  select: { from: string; to?: string; end?: boolean },
) {
  const doc = textSchema.nodeFromJSON(markdownDoc(markdown));
  const from = select.end
    ? doc.content.size - 1
    : textPosition(doc, select.from);
  const to = select.to ? textPosition(doc, select.to) + select.to.length : from;
  const { tr } = EditorState.create({
    doc,
    selection: TextSelection.create(doc, from, to),
  });
  const wrapped = wrapSelectedLines(tr, kind);
  return {
    wrapped,
    doc: tr.doc,
    markdown: docMarkdown(tr.doc),
    selected: tr.doc.textBetween(tr.selection.from, tr.selection.to, "\n"),
  };
}

describe("wrapping lines in a list", () => {
  it("gives every selected line its own item and keeps the selection", () => {
    const result = wrapLines("Intro\nCut costs\nHired", "bulletList", {
      from: "Cut",
      to: "Hired",
    });
    expect(result.markdown).toBe("Intro\n- Cut costs\n- Hired");
    expect(result.selected).toBe("Cut costs\nHired");
  });

  it("numbers the selected lines", () => {
    expect(
      wrapLines("First\nSecond", "orderedList", { from: "First", to: "Second" })
        .markdown,
    ).toBe("1. First\n2. Second");
  });

  it("starts an empty item on the new line after a line break", () => {
    const result = wrapLines("Intro\n", "bulletList", { from: "", end: true });
    expect(result.doc.lastChild?.type.name).toBe("bulletList");
    expect(result.doc.firstChild?.textContent).toBe("Intro");
  });

  it("joins the list next to it", () => {
    const result = wrapLines("- One\nTwo", "bulletList", { from: "Two" });
    expect(result.markdown).toBe("- One\n- Two");
    expect(result.doc.childCount).toBe(1);
  });

  it("leaves lines that are already in a list to the list toggle", () => {
    expect(wrapLines("- One", "bulletList", { from: "One" }).wrapped).toBe(
      false,
    );
  });
});
