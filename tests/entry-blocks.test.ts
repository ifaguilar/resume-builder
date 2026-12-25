import { describe, expect, it } from "vitest";

import { checkFacts } from "#/features/fact-check/check-facts";
import type { Resume } from "#/features/resume/resume-schema";
import type { PdfText } from "#/shared/lib/pdf-text";
import { pdfOf } from "#tests/source-of";
import { SOURCE_SAMPLES } from "#tests/source-samples";

type Jobs = NonNullable<Resume["work"]>;

const JOBS = [
  "Store Manager, Acme",
  "April 2021 - Present",
  "Opened two stores",
  "Sales Associate, Fenwick",
  "June 2015 - March 2021",
  "Trained new staff",
];
const WORK: Jobs = [
  {
    name: "Acme",
    position: "Store Manager",
    startDate: "2021-04",
    highlights: ["Opened two stores"],
  },
  {
    name: "Fenwick",
    position: "Sales Associate",
    startDate: "2015-06",
    endDate: "2021-03",
    highlights: ["Trained new staff"],
  },
];

function marksOf(work: Jobs, pdf: PdfText) {
  return checkFacts({ work }, pdf)
    .checks.filter(({ reason }) => reason !== undefined)
    .map(({ path, reason }) => `${path.slice(1).join(".")} ${reason}`);
}

function swap(
  jobs: Jobs,
  key: "name" | "position" | "startDate" | "highlights",
) {
  const [first, second] = structuredClone(jobs);
  if (!first || !second) {
    throw new Error("Two jobs are needed");
  }
  return [
    { ...first, [key]: second[key] },
    { ...second, [key]: first[key] },
    ...jobs.slice(2),
  ];
}

describe.each(SOURCE_SAMPLES)("jobs in $name", ({ resume, pdf }) => {
  const work = resume.work ?? [];

  it.each(["name", "position", "startDate", "highlights"] as const)(
    "marks a %s taken from another job",
    (key) => {
      const marks = marksOf(swap(work, key), pdf);
      expect(marks.some((mark) => mark.startsWith(`0.${key}`))).toBe(true);
      expect(marks.some((mark) => mark.startsWith(`1.${key}`))).toBe(true);
    },
  );
});

describe("jobs", () => {
  it("gives correct jobs no marks", () => {
    expect(marksOf(WORK, pdfOf(...JOBS))).toEqual([]);
  });

  it("says when a value stands under another job", () => {
    expect(marksOf(swap(WORK, "highlights"), pdfOf(...JOBS))).toEqual([
      "0.highlights.0 otherEntry",
      "1.highlights.0 otherEntry",
    ]);
  });

  it("says when start and end are swapped", () => {
    const [first, second] = structuredClone(WORK);
    const swapped = {
      ...second,
      startDate: second?.endDate,
      endDate: second?.startDate,
    };
    expect(marksOf([first ?? {}, swapped], pdfOf(...JOBS))).toEqual([
      "1.startDate otherEnd",
      "1.endDate otherEnd",
    ]);
  });

  it("says when an end date was left out", () => {
    const [first, second] = structuredClone(WORK);
    expect(
      marksOf([first ?? {}, { ...second, endDate: "" }], pdfOf(...JOBS)),
    ).toEqual(["1.endDate ended"]);
  });

  it("lets several roles share the employer above them", () => {
    const pdf = pdfOf(
      "Acme",
      "Store Manager, April 2021 - Present",
      "Opened two stores",
      "Sales Associate, June 2015 - March 2021",
      "Trained new staff",
    );
    const work = WORK.map((job) => Object.assign({}, job, { name: "Acme" }));
    expect(marksOf(work, pdf)).toEqual([]);
    expect(marksOf(swap(work, "position"), pdf)).toEqual([
      "0.position otherEntry",
      "1.position otherEntry",
    ]);
  });
});
