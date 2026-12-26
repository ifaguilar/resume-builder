import { expect, it } from "vitest";

import { importSummary } from "#/features/ai-import/import-summary";
import { checkFacts } from "#/features/fact-check/check-facts";
import type { Resume } from "#/features/resume/resume-schema";
import { pdfOf } from "#tests/source-of";

const RESUME: Resume = {
  basics: { name: "Ana Torres", summary: "Builds tools." },
  work: [{ name: "Acme" }, { name: "Globex" }],
  skills: [
    { name: "Web", keywords: ["CSS", "HTML"] },
    { keywords: ["Kubernetes"] },
  ],
  projects: [],
};

function summaryOf(...lines: string[]) {
  const pdf = pdfOf(...lines);
  return importSummary(
    { ok: true, resume: RESUME, pdf, facts: checkFacts(RESUME, pdf) },
    "es",
  );
}

it("counts each section, what to check and what was left out", () => {
  expect(
    summaryOf(
      "Ana Torres",
      "Builds tools.",
      "Acme",
      "Globex",
      "Web: CSS, HTML",
      "Plays the violin on Sundays",
    ),
  ).toEqual({
    name: "Ana Torres",
    sections: [
      { title: "Perfil profesional", count: 1 },
      { title: "Experiencia laboral", count: 2 },
      { title: "Habilidades", count: 3 },
    ],
    toCheck: 1,
    notImported: 1,
    scan: false,
  });
});

it("asks to check every value of a scan", () => {
  expect(summaryOf()).toMatchObject({
    toCheck: 8,
    notImported: 0,
    scan: true,
  });
});
