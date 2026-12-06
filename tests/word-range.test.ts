import { describe, expect, it } from "vitest";

import {
  caretWord,
  wordRange,
} from "#/features/resume-form/fields/rich-text/word-range";

function widened(text: string, start: number, end: number, locale?: string) {
  const range = wordRange(text, { start, end }, locale);
  return text.slice(range.start, range.end);
}

function caretIn(value: string, offset: number, locale?: string) {
  const word = caretWord(value, offset, locale);
  return word ? value.slice(word.start, word.end) : undefined;
}

describe("wordRange", () => {
  it("selects the word around a caret", () => {
    expect(widened("Cut costs by half", 6, 6)).toBe("costs");
  });

  it("selects the word a caret ends", () => {
    expect(widened("Cut costs by half", 9, 9)).toBe("costs");
  });

  it("keeps a caret between spaces where it is", () => {
    expect(wordRange("Cut  costs", { start: 4, end: 4 })).toEqual({
      start: 4,
      end: 4,
    });
  });

  it("widens a partial selection to whole words", () => {
    expect(widened("Cut costs by half", 5, 11)).toBe("costs by");
  });

  it("keeps a selection that already covers whole words", () => {
    expect(widened("Cut costs by half", 4, 9)).toBe("costs");
  });

  it("does not widen past punctuation at the edges", () => {
    expect(widened("Grew sales 31%.", 12, 13)).toBe("31");
  });

  it("keeps an apostrophe inside an English word", () => {
    expect(widened("Didn't stop", 1, 2, "en")).toBe("Didn't");
  });

  it("treats accented letters as part of the word", () => {
    expect(widened("Reduje el tiempo de diseño a la mitad", 22, 23, "es")).toBe(
      "diseño",
    );
    expect(widened("Größe der Datenbank halbiert", 1, 2, "de")).toBe("Größe");
    expect(widened("Réduit les coûts de moitié", 13, 13, "fr")).toBe("coûts");
  });
});

describe("caretWord", () => {
  const text = "Cut costs by half";

  it("finds the word a caret sits inside", () => {
    expect(caretIn(text, 6)).toBe("costs");
  });

  it("finds no word for a caret at a word's start", () => {
    expect(caretIn(text, 4)).toBeUndefined();
  });

  it("finds no word for a caret at a word's end", () => {
    expect(caretIn(text, 9)).toBeUndefined();
    expect(caretIn(text, text.length)).toBeUndefined();
  });

  it("finds no word for a caret between spaces", () => {
    expect(caretIn("Cut  costs", 4)).toBeUndefined();
  });

  it("finds an accented word around the caret", () => {
    expect(caretIn("Réduit les coûts de moitié", 13, "fr")).toBe("coûts");
  });
});
