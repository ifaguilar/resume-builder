import { describe, expect, it } from "vitest";

import { parseInline } from "#/features/resume/inline-markdown";
import {
  blocksText,
  escapeListMarker,
  parseBlocks,
} from "#/features/resume/markdown-blocks";

describe("parseBlocks", () => {
  it("keeps plain lines as one paragraph with line breaks", () => {
    expect(parseBlocks("First line\nSecond **line**")).toEqual([
      {
        kind: "paragraph",
        text: [{ text: "First line\nSecond " }, { text: "line", bold: true }],
      },
    ]);
  });

  it.each(["- a\n* b\n+ c", "   - a\n- b\n-\tc"])(
    "reads every bullet marker in %j",
    (markdown) => {
      expect(parseBlocks(markdown)).toEqual([
        {
          kind: "bullets",
          items: [[{ text: "a" }], [{ text: "b" }], [{ text: "c" }]],
        },
      ]);
    },
  );

  it("numbers a list from its first number", () => {
    expect(parseBlocks("4. Four\n9) Nine")).toEqual([
      {
        kind: "numbers",
        start: 4,
        items: [[{ text: "Four" }], [{ text: "Nine" }]],
      },
    ]);
  });

  it("splits paragraphs and lists in the order written", () => {
    expect(
      parseBlocks("Intro\n- One\n- Two\nMiddle\n1. Step\n- Back to bullets"),
    ).toEqual([
      { kind: "paragraph", text: [{ text: "Intro" }] },
      { kind: "bullets", items: [[{ text: "One" }], [{ text: "Two" }]] },
      { kind: "paragraph", text: [{ text: "Middle" }] },
      { kind: "numbers", start: 1, items: [[{ text: "Step" }]] },
      { kind: "bullets", items: [[{ text: "Back to bullets" }]] },
    ]);
  });

  it.each([
    "-5% churn",
    "2024 - 2025",
    "1.5x faster",
    "    - four spaces",
    "*bold* start",
  ])("leaves %j as a paragraph", (line) => {
    expect(parseBlocks(line).map((block) => block.kind)).toEqual(["paragraph"]);
  });

  it("drops empty paragraphs", () => {
    expect(parseBlocks("")).toEqual([]);
  });

  it("counts printed text without markers", () => {
    expect(blocksText(parseBlocks("Lead **dev**\n- Cut costs\n2. Hired"))).toBe(
      "Lead dev\nCut costs\nHired",
    );
  });
});

describe("escapeListMarker", () => {
  it.each([
    "- not a list",
    "+ plus",
    "* star",
    "1. one",
    "12) twelve",
    "  - x",
  ])("keeps %j a paragraph that prints as typed", (line) => {
    const escaped = escapeListMarker(line);
    expect(parseBlocks(escaped)).toEqual([
      { kind: "paragraph", text: [{ text: line }] },
    ]);
    expect(parseInline(escaped)).toEqual([{ text: line }]);
  });

  it.each(["Plain", "-5%", "1.5x", "2024 - 2025"])(
    "leaves %j alone",
    (line) => {
      expect(escapeListMarker(line)).toBe(line);
    },
  );
});
