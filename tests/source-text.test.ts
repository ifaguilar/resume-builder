import { describe, expect, it } from "vitest";

import {
  findText,
  lineAt,
  readSource,
} from "#/features/fact-check/source-text";
import { pdfOf, sourceOf } from "#tests/source-of";

function isFound(value: string, ...lines: string[]) {
  return findText(sourceOf(...lines), value).length > 0;
}

function accents(value: string, line: string) {
  return findText(sourceOf(line), value).map(({ sameAccents }) => sameAccents);
}

describe("findText", () => {
  it.each([
    ["Managed a team", "Managed  a\u00a0team"],
    ["Reduced costs", "reduced COSTS"],
    ["Office workflow", "O\ufb03ce work\ufb02ow"],
    ['Fortune\'s "best"', "Fortune’s “best”"],
    ["2019 - 2021", "2019 – 2021"],
    ["Café Ruiz", "Cafe\u0301 Ruiz"],
    ["Straße", "STRASSE"],
  ])("finds %s in %s", (value, line) => {
    expect(isFound(value, line)).toBe(true);
  });

  it("finds a value broken over two lines, with or without a hyphen", () => {
    expect(isFound("customer support", "Led customer", "support")).toBe(true);
    expect(isFound("development", "Led develop-", "ment work")).toBe(true);
    expect(isFound("full-time", "a full-", "time job")).toBe(true);
  });

  it.each([
    ["Java", "JavaScript"],
    ["C", "C++ and C#"],
    ["35", "350 people"],
    ["53 people", "35 people"],
    ["5%", "-5%"],
    ["-5%", "5%"],
    ["$40", "€40"],
    ["15", "1.5"],
    ["1.5", "15"],
    ["$1", "$1.5 million"],
    ["35", "35,000 orders"],
    ["000 orders", "35,000 orders"],
    ["35", "35+ people"],
  ])("does not find %s in %s", (value, line) => {
    expect(isFound(value, line)).toBe(false);
  });

  it("finds a number at the end of a sentence", () => {
    expect(isFound("grew to 35", "It grew to 35. Then")).toBe(true);
  });

  it("tells whether the value kept the accents of the PDF", () => {
    expect(accents("Peñalver", "PEÑALVER")).toEqual([true]);
    expect(accents("Penalver", "Peñalver")).toEqual([false]);
    expect(accents("Compétences", "COMPETENCES")).toEqual([true]);
  });

  it("matches capitals only when asked to", () => {
    const source = sourceOf("ready to go");
    expect(findText(source, "Go")).toHaveLength(1);
    expect(findText(source, "Go", true)).toEqual([]);
  });

  it("finds nothing for a value without letters or digits", () => {
    expect(isFound("•", "• Item")).toBe(false);
  });
});

describe("lineAt", () => {
  it("gives the line a match starts on", () => {
    const source = sourceOf("First", "Second", "Third");
    const [match] = findText(source, "Third");
    expect(lineAt(source, match?.from ?? 0)).toBe(2);
  });
});

describe("readSource", () => {
  it("keeps the two sides of a wide gap apart", () => {
    const pdf = pdfOf("Acme Denver");
    const [line] = pdf.lines;
    const source = readSource({
      ...pdf,
      lines: line ? [{ ...line, gaps: ["Acme".length] }] : [],
    });
    expect(source.text).toBe("Acme\tDenver\n");
  });
});
