import { describe, expect, it } from "vitest";

import { checkFacts } from "#/features/fact-check/check-facts";
import type { Resume } from "#/features/resume/resume-schema";
import { pdfOf } from "#tests/source-of";
import { SOURCE_SAMPLES } from "#tests/source-samples";
import type { SourceSample } from "#tests/source-samples";

function marksOf({ resume, pdf }: SourceSample) {
  return checkFacts(resume, pdf)
    .checks.filter(({ reason }) => reason !== undefined)
    .map(({ path, reason }) => `${path.join(".")} ${reason}`);
}

describe.each(SOURCE_SAMPLES)("checkFacts on $name", ({ resume, pdf }) => {
  function marksAfter(change: (work: NonNullable<Resume["work"]>) => void) {
    const changed = structuredClone(resume);
    change(changed.work ?? []);
    return marksOf({ resume: changed, pdf });
  }

  it("gives a correct CV no marks", () => {
    expect(marksOf({ resume, pdf })).toEqual([]);
  });

  it("marks an invented title, number, year and word", () => {
    const marks = marksAfter(([job]) => {
      if (job) {
        job.position = `Chief ${job.position}`;
        job.startDate = "1999-01";
        job.highlights = job.highlights?.map((text) =>
          /\d/.test(text) ? text.replace(/\d+/, "77") : `${text} worldwide`,
        );
      }
    });
    const bullets = resume.work?.[0]?.highlights?.length ?? 0;
    expect(marks).toHaveLength(bullets + 2);
    expect(marks[0]).toMatch(/^work\.0\.position reworded$/);
    expect(marks).toContain("work.0.startDate missing");
  });
});

describe("checkFacts", () => {
  it("gives the line of each value", () => {
    const { checks } = checkFacts(
      { basics: { name: "Priya Holloway", email: "priya@example.com" } },
      pdfOf("Priya Holloway", "priya@example.com"),
    );
    expect(checks).toEqual([
      { path: ["basics", "name"], value: "Priya Holloway", line: 0 },
      { path: ["basics", "email"], value: "priya@example.com", line: 1 },
    ]);
  });

  it("says so when the PDF has no text to check against", () => {
    const { checks } = checkFacts({ basics: { name: "Priya" } }, pdfOf());
    expect(checks.map(({ reason }) => reason)).toEqual(["noText"]);
  });

  it("marks a value as long as one of its sentences is not in the PDF", () => {
    const { checks } = checkFacts(
      { basics: { summary: "Led a team. Won three awards." } },
      pdfOf("Led a team."),
    );
    expect(checks.map(({ reason }) => reason)).toEqual(["missing"]);
  });
});
