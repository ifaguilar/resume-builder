import { isDeepStrictEqual } from "node:util";

import { describe, expect, it } from "vitest";

import {
  parseInline,
  serializeInline,
} from "#/features/resume/inline-markdown";
import { richTextString } from "#/features/resume/rich-text";
import type { TextRun } from "#/features/resume/rich-text";

describe("parseInline", () => {
  it("draws bold around whole words", () => {
    expect(parseInline("**Led** a team")).toEqual([
      { text: "Led", bold: true },
      { text: " a team" },
    ]);
  });

  it.each([
    ["**Led**, then", "Led"],
    ["(**Go**)", "Go"],
    ["Grew **40%**", "40%"],
    ["At **Universidad Autónoma**.", "Universidad Autónoma"],
  ])("draws %j with %j bold", (source, bold) => {
    expect(parseInline(source)).toContainEqual({ text: bold, bold: true });
  });

  it.each([
    "Arch**itected** it",
    "**Arch**itected",
    "Café**ñ**o",
    "def __init__ and snake_case_name",
    "_italic_ word",
    "5*3*2 = 30",
    "*args and **kwargs",
    "SELECT * FROM t",
    "![logo](https://a.com/x.png)",
    "<b>raw</b> html",
    "# Heading",
    "- item",
    "1. item",
    "| a | b |",
    "AT&amp;T & co",
    "C:\\Users\\path",
    "~~gone~~",
    "https://a.com bare",
  ])("prints %j as typed", (source) => {
    expect(parseInline(source)).toEqual([{ text: source }]);
  });

  it("draws italics around whole words", () => {
    expect(parseInline("*Note:* run it")).toEqual([
      { text: "Note:", italic: true },
      { text: " run it" },
    ]);
    expect(parseInline("***both***")).toEqual([
      { text: "both", bold: true, italic: true },
    ]);
  });

  it("prints code as typed", () => {
    expect(parseInline("run `pnpm **dev**`")).toEqual([
      { text: "run `pnpm **dev**`" },
    ]);
  });

  it("drops a backslash before a mark", () => {
    expect(parseInline("\\*star\\* and 50\\%")).toEqual([
      { text: "*star* and 50%" },
    ]);
  });

  it.each([
    "https://a.com/case",
    "http://a.com",
    "mailto:ana@example.com",
    "HTTPS://A.COM",
  ])("links to %j", (href) => {
    expect(parseInline(`See [the case](${href}).`)).toEqual([
      { text: "See " },
      { text: "the case", href },
      { text: "." },
    ]);
  });

  it("links an autolink with its address as the label", () => {
    expect(parseInline("<https://a.com>")).toEqual([
      { text: "https://a.com", href: "https://a.com" },
    ]);
  });

  it("keeps bold inside a link and a link inside bold", () => {
    expect(parseInline("**[Go](https://go.dev)**")).toEqual([
      { text: "Go", bold: true, href: "https://go.dev" },
    ]);
    expect(parseInline("[**Go** lib](https://go.dev)")).toEqual([
      { text: "Go", bold: true, href: "https://go.dev" },
      { text: " lib", href: "https://go.dev" },
    ]);
  });

  it.each([
    "[x](javascript:alert(1))",
    "[x](/path)",
    "[x](tel:+15550100)",
    "[x](ftp://a.com)",
  ])("prints %j as typed", (source) => {
    expect(parseInline(source)).toEqual([{ text: source }]);
  });

  it("keeps line breaks", () => {
    expect(richTextString(parseInline("One\ntwo"))).toBe("One\ntwo");
    expect(richTextString(parseInline("One  \ntwo"))).toBe("One\ntwo");
  });

  it("gives empty text no runs", () => {
    expect(parseInline("")).toEqual([]);
  });
});

const ROUND_TRIPS = [
  "Cut cloud spend by 31% after profiling",
  "Cut **31%** of spend",
  "Led *distributed* teams",
  "Built [Budget](https://example.com) app",
  "Wrote SELECT * FROM queries",
  "Linted *.ts files and 2 * 3",
  "Used snake_case and _x_ names",
  "un**believ**able",
  "# not a heading",
  "- dash start",
  "1. first",
  "Used <div> tags",
  "Ran `pnpm build`",
  "[site](example.com)",
  "Line one\nLine two",
  "R&D and A < B",
  "***key***",
  "Array[0] and (note)",
  "Mail ana@example.com or https://example.com",
  "Spaces  double",
  "**bold** and *it* and [l](mailto:ana@example.com)",
  "[**Go** lib](https://go.dev)",
];

const RUN_PIECES = [
  "Led",
  " ",
  "team",
  "*",
  "**",
  "[x]",
  "(y)",
  "\\",
  "<https://a.com>",
  "`",
  "31%",
  "\n",
  "é",
];
const STYLES = [
  {},
  { bold: true },
  { italic: true },
  { bold: true, italic: true },
  { href: "https://a.com/x" },
  { bold: true, href: "https://a.com/x" },
] as const;
const GENERATED_CASES = 400;
const MAX_RUNS = 5;
const MAX_PIECES = 3;

function seededRandom(seed: number) {
  let state = seed;
  return (count: number) => {
    state = (state * 1_103_515_245 + 12_345) % 2_147_483_648;
    return state % count;
  };
}

const SPACE_BEFORE_BREAK = /[ \t]+(?=\n)/g;

function generatedRuns(next: (count: number) => number, pad = ""): TextRun[] {
  return Array.from({ length: next(MAX_RUNS) + 1 }, () => {
    const pieces = Array.from(
      { length: next(MAX_PIECES) + 1 },
      () => RUN_PIECES[next(RUN_PIECES.length)] ?? "",
    );
    return {
      text: `${pad}${pieces.join("")}${pad}`,
      ...STYLES[next(STYLES.length)],
    };
  });
}

function visibleText(runs: TextRun[]): string {
  return richTextString(runs).replace(SPACE_BEFORE_BREAK, "");
}

describe("serializeInline", () => {
  it.each(ROUND_TRIPS)("writes %j back unchanged", (source) => {
    expect(serializeInline(parseInline(source))).toBe(source);
  });

  it("writes bold, italics and links", () => {
    expect(
      serializeInline([
        { text: "Grew " },
        { text: "40%", bold: true },
        { text: " in " },
        { text: "one", italic: true },
        { text: " year, see " },
        { text: "the case", href: "https://a.com" },
      ]),
    ).toBe("Grew **40%** in *one* year, see [the case](https://a.com)");
  });

  it("moves spaces outside the marks", () => {
    expect(
      serializeInline([{ text: "Led ", bold: true }, { text: "a team" }]),
    ).toBe("**Led** a team");
  });

  it("escapes typed marks only when they would format", () => {
    expect(serializeInline([{ text: "Type **raw** marks" }])).toBe(
      "Type \\*\\*raw\\*\\* marks",
    );
    expect(serializeInline([{ text: "SELECT * FROM" }])).toBe("SELECT * FROM");
  });

  it("drops bold inside a word", () => {
    expect(serializeInline([{ text: "ma" }, { text: "rks", bold: true }])).toBe(
      "marks",
    );
  });

  it("drops a link that isn't web or mail", () => {
    expect(serializeInline([{ text: "x", href: "javascript:alert(1)" }])).toBe(
      "x",
    );
  });

  it("drops spaces before a line break", () => {
    expect(serializeInline([{ text: "One  \ntwo" }])).toBe("One\ntwo");
  });

  it("encodes spaces and parentheses in a link", () => {
    expect(
      serializeInline([{ text: "doc", href: "https://a.com/a b(1)" }]),
    ).toBe("[doc](https://a.com/a%20b%281%29)");
  });

  it("keeps every character and reads back what it writes", () => {
    const next = seededRandom(1);
    const cases = Array.from({ length: GENERATED_CASES }, () =>
      generatedRuns(next),
    );
    const changed = cases.filter((runs) => {
      const read = parseInline(serializeInline(runs));
      return (
        visibleText(read) !== visibleText(runs) ||
        !isDeepStrictEqual(parseInline(serializeInline(read)), read)
      );
    });
    expect(changed).toEqual([]);
  });

  it("keeps the formatting of whole words", () => {
    const next = seededRandom(2);
    const cases = Array.from({ length: GENERATED_CASES }, () =>
      generatedRuns(next, " "),
    );
    const lost = cases.filter((runs) => {
      const read = parseInline(serializeInline(runs));
      return (
        read.filter((run) => run.bold || run.italic).length === 0 &&
        runs.some((run) => (run.bold || run.italic) && run.text.trim() !== "")
      );
    });
    expect(lost).toEqual([]);
  });
});
