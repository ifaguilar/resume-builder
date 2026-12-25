import { describe, expect, it } from "vitest";

import { checkFacts } from "#/features/fact-check/check-facts";
import type { Resume } from "#/features/resume/resume-schema";
import type { PdfText } from "#/shared/lib/pdf-text";
import { pdfOf } from "#tests/source-of";
import { SOURCE_SAMPLES } from "#tests/source-samples";

function unusedText(resume: Resume, pdf: PdfText) {
  return checkFacts(resume, pdf).unusedLines.map(
    (line) => pdf.lines[line]?.text ?? "",
  );
}

function lettersOf(text: string) {
  return text.normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
}

describe.each(SOURCE_SAMPLES)("unused lines of $name", ({ resume, pdf }) => {
  it("lists nothing when the CV holds everything", () => {
    expect(unusedText(resume, pdf)).toEqual([]);
  });

  it("lists a bullet that was left out", () => {
    const changed = structuredClone(resume);
    const [left] = changed.work?.[0]?.highlights?.splice(0, 1) ?? [];
    const start = lettersOf(left ?? "").slice(0, "a few letters".length);
    expect(lettersOf(unusedText(changed, pdf).join(""))).toContain(start);
  });
});

describe("unusedLines", () => {
  const resume = { basics: { name: "Priya", summary: "Led a team" } };

  it("leaves out section titles and page numbers", () => {
    const pdf = pdfOf("Priya", "PROFILE", "Led a team", "Page 1 of 2", "2 / 2");
    expect(unusedText(resume, pdf)).toEqual([]);
  });

  it("leaves out a line repeated on another page", () => {
    const pdf = pdfOf("Priya", "Led a team", "Confidential", "Confidential");
    expect(unusedText(resume, pdf)).toEqual(["Confidential", "Confidential"]);
    const paged = pdf.lines.map((line, index) =>
      Object.assign({}, line, { page: index }),
    );
    expect(unusedText(resume, { ...pdf, lines: paged })).toEqual([]);
  });

  it("lists a used line only if four words in a row were left out", () => {
    const short = pdfOf("Priya", "Led a team in Oslo");
    const long = pdfOf("Priya", "Led a team across five countries in Europe");
    expect(unusedText(resume, short)).toEqual([]);
    expect(unusedText(resume, long)).toHaveLength(1);
  });

  it("counts the closest line of a reworded value as used", () => {
    const pdf = pdfOf("Priya", "Led a team of 35 people");
    const reworded = {
      basics: { name: "Priya", summary: "Led a team of 53 people" },
    };
    expect(unusedText(reworded, pdf)).toEqual([]);
  });
});
