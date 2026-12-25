import { describe, expect, it } from "vitest";

import {
  findName,
  findSentences,
  findSkill,
  findWords,
} from "#/features/fact-check/find-text-fact";
import { lineAt } from "#/features/fact-check/source-text";
import { sourceOf } from "#tests/source-of";

function reasonsOf(markdown: string, ...lines: string[]) {
  return findSentences(sourceOf(...lines), markdown).map(
    ({ reason }) => reason,
  );
}

function titleReason(value: string, line: string) {
  return findName(sourceOf(line), value, { followedBy: ["Acme"] }).reason;
}

describe("findSentences", () => {
  it("accepts Markdown, merged bullets and another order", () => {
    const lines = ["• Cut costs by 20%", "• Led a team of 35 people."];
    expect(
      reasonsOf("**Led** a team of *35 people*. Cut costs by 20%", ...lines),
    ).toEqual([undefined, undefined]);
  });

  it.each([
    ["Led a team of 53 people", "reworded"],
    ["Led a global team of 35 people", "reworded"],
    ["Won an award from the mayor", "missing"],
  ])("flags %s", (value, reason) => {
    expect(reasonsOf(value, "Led a team of 35 people")).toEqual([reason]);
  });

  it("flags only the sentence that is not in the PDF", () => {
    expect(
      reasonsOf("Led a team. Tripled the revenue.", "Led a team."),
    ).toEqual([undefined, "missing"]);
  });

  it("flags a number that lost the word after it", () => {
    expect(reasonsOf("Saved $2", "Saved $2 million in fees")).toEqual([
      "shortened",
    ]);
    expect(reasonsOf("Saved $2", "Saved $2")).toEqual([undefined]);
  });
});

describe("findWords", () => {
  it("points a reworded value at the closest line", () => {
    const source = sourceOf(
      "Opened two stores",
      "Led a team of 35 people",
      "Trained new staff",
    );
    const { matches } = findWords(source, "Led a team of 53 people");
    expect(matches.map(({ from }) => lineAt(source, from))).toEqual([1]);
  });

  it("flags a value that lost its accents", () => {
    expect(findWords(sourceOf("Íñigo Peñalver"), "Inigo Penalver").reason).toBe(
      "accent",
    );
  });
});

describe("findSkill", () => {
  it.each([
    ["Go", "We go further", "reworded"],
    ["Go", "Python, Go, SQL", undefined],
    ["C", "C++, Java", "reworded"],
    ["typescript", "TypeScript", undefined],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findSkill(sourceOf(line), value).reason).toBe(reason);
  });
});

describe("findName", () => {
  it.each([
    ["Store Manager", "Assistant Store Manager", "shortened"],
    ["Store Manager", "Store Manager, Acme", undefined],
    ["Store Manager", "Store Manager April 2021", undefined],
    ["Acme", "Store Manager at Acme", undefined],
    ["Acme", "Acme Holdings", "shortened"],
    ["Senior Store Manager", "Store Manager", "reworded"],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findName(sourceOf(line), value).reason).toBe(reason);
  });

  it("accepts a title before a joining word only if its employer follows", () => {
    expect(titleReason("Analista", "Analista en Acme")).toBeUndefined();
    expect(titleReason("Analista", "Analista en prácticas")).toBe("shortened");
  });
});
