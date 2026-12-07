import { getSchema } from "@tiptap/core";
import { Bold } from "@tiptap/extension-bold";
import { Italic } from "@tiptap/extension-italic";
import { Text } from "@tiptap/extension-text";
import type { Node as ProseMirrorNode } from "@tiptap/pm/model";
import { wrapInList } from "@tiptap/pm/schema-list";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { describe, expect, it } from "vitest";

import { LinkMark } from "#/features/resume-form/fields/rich-text/link-mark";
import { splitLines } from "#/features/resume-form/fields/rich-text/one-line-per-block";
import {
  BULLET_LIST_NODE,
  HARD_BREAK_NODE,
  LIST_ITEM_NODE,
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
import type { Resume } from "#/features/resume/resume-schema";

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

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

const fixtureTexts: string[] = [];
for (const resume of Object.values(fixtures)) {
  const texts = [
    resume.basics?.summary,
    ...(resume.projects ?? []).map((project) => project.description),
  ];
  for (const text of texts) {
    if (typeof text === "string") {
      fixtureTexts.push(text);
    }
  }
}

describe("one paragraph per line", () => {
  it("gives every line its own paragraph, blank lines included", () => {
    const doc = textSchema.nodeFromJSON(
      markdownDoc("Intro\n\n**Bold\nacross**"),
    );
    expect(doc.content.content.map((node) => node.textContent)).toEqual([
      "Intro",
      "",
      "Bold",
      "across",
    ]);
  });

  it.each([
    "Intro\n\nAfter a blank line",
    "Intro\n",
    "\nLeading",
    "*it* and [link](https://example.com)\n\\- escaped\n2024\\. escaped",
    ...fixtureTexts,
  ])("keeps %j as typed", (markdown) => {
    expect(textRoundTrip(markdown)).toBe(markdown);
  });

  it.each([
    ["**Bold\nacross** lines", "**Bold**\n**across** lines"],
    ["- a\n\n- b", "- a\n- b"],
    ["Line  \nwith trailing spaces  ", "Line\nwith trailing spaces  "],
  ])("writes %j as %j", (markdown, written) => {
    expect(textRoundTrip(markdown)).toBe(written);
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

function emptyLinePosition(doc: ProseMirrorNode): number {
  let found = -1;
  doc.forEach((node, offset) => {
    if (found === -1 && node.isTextblock && node.content.size === 0) {
      found = offset + 1;
    }
  });
  return found;
}

function wrapAt(markdown: string, from: number, to = from): ProseMirrorNode {
  const doc = textSchema.nodeFromJSON(markdownDoc(markdown));
  let state = EditorState.create({
    doc,
    selection: TextSelection.create(doc, from, to),
  });
  const listType = textSchema.nodes[BULLET_LIST_NODE];
  if (listType) {
    wrapInList(listType)(state, (tr) => {
      state = state.apply(tr);
    });
  }
  return state.doc;
}

describe("wrapping lines in a list", () => {
  it("wraps only the empty line the caret is on", () => {
    const doc = textSchema.nodeFromJSON(markdownDoc("One\n\nTwo"));
    const wrapped = wrapAt("One\n\nTwo", emptyLinePosition(doc));
    expect(blockTexts(wrapped)).toEqual(["One", "bulletList: ", "Two"]);
  });

  it("gives every selected line its own item", () => {
    const markdown = "Intro\nCut costs\nHired";
    const doc = textSchema.nodeFromJSON(markdownDoc(markdown));
    const from = textPosition(doc, "Cut");
    const to = textPosition(doc, "Hired") + "Hired".length;
    expect(docMarkdown(wrapAt(markdown, from, to))).toBe(
      "Intro\n- Cut costs\n- Hired",
    );
  });
});

function textNode(text: string) {
  return textSchema.text(text);
}

function paragraphNode(...content: ProseMirrorNode[]) {
  return textSchema.node("paragraph", null, content);
}

function splitDoc(...blocks: ProseMirrorNode[]) {
  const doc = textSchema.node("doc", null, blocks);
  const tr = splitLines(EditorState.create({ doc }));
  return tr?.doc;
}

function blockTexts(doc: ProseMirrorNode | undefined) {
  const texts: string[] = [];
  doc?.forEach((block) => {
    texts.push(
      block.isTextblock
        ? block.textContent
        : `${block.type.name}: ${blockLines(block.content).join(" | ")}`,
    );
  });
  return texts;
}

function lineBreak() {
  return textSchema.node(HARD_BREAK_NODE);
}

function item(...content: ProseMirrorNode[]) {
  return textSchema.node(LIST_ITEM_NODE, null, content);
}

function bullets(...items: ProseMirrorNode[]) {
  return textSchema.node(BULLET_LIST_NODE, null, items);
}

describe("splitLines", () => {
  it("splits a paragraph at each line break", () => {
    const doc = splitDoc(
      paragraphNode(textNode("One"), lineBreak(), textNode("Two"), lineBreak()),
    );
    expect(blockTexts(doc)).toEqual(["One", "Two", ""]);
  });

  it("starts a new item at a line break inside an item", () => {
    const doc = splitDoc(
      bullets(
        item(paragraphNode(textNode("One"), lineBreak(), textNode("Two"))),
      ),
    );
    expect(blockTexts(doc)).toEqual(["bulletList: One | Two"]);
    expect(doc?.firstChild?.childCount).toBe(2);
  });

  it("gives each paragraph in an item its own item", () => {
    const doc = splitDoc(
      bullets(
        item(paragraphNode(textNode("One")), paragraphNode(textNode("Two"))),
        item(paragraphNode(textNode("Three"))),
      ),
    );
    expect(doc?.firstChild?.childCount).toBe(3);
    expect(doc ? docMarkdown(doc) : undefined).toBe("- One\n- Two\n- Three");
  });

  it("leaves a document with one line per block alone", () => {
    expect(
      splitDoc(
        paragraphNode(textNode("One")),
        bullets(item(paragraphNode(textNode("Two")))),
      ),
    ).toBeUndefined();
  });
});
