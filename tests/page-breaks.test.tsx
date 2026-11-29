import { fileURLToPath } from "node:url";

import { Font, renderToBuffer } from "@react-pdf/renderer";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { PAGE_SIZES } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { DefaultTemplate } from "#/features/templates/default/default-template";
import { FONT_FAMILY, FONT_FILES } from "#/features/templates/fonts/constants";
import { resumeContent } from "#/features/templates/resume-content";

const PUBLIC_DIR = new URL("../public", import.meta.url);
const FIRST_PAGE = 1;
const Y = 5;
// About one body line of summary per step, over more than a page of shift,
// so every block reaches the bottom of a page at some step.
const FILLER_WORD = "outcomes";
const WORDS_PER_STEP = 15;
const STEPS = 30;
// Lines sit 15 pt apart; closer distinct baselines are drawn over each other.
const MIN_LINE_GAP_PT = 12;
const SAME_LINE_PT = 0.5;
const SLOW_SWEEP_MS = 120_000;

const fixtures = import.meta.glob<Resume>("/tests/fixtures/*.json", {
  eager: true,
  import: "default",
});

const HIDDEN_PROJECTS: Settings["sections"] = DEFAULT_SETTINGS.sections.map(
  (section) =>
    section.id === "projects" ? { ...section, visible: false } : section,
);

const cases = [
  {
    name: "junior without projects",
    fixture: "junior",
    sections: HIDDEN_PROJECTS,
  },
  { name: "senior", fixture: "senior", sections: DEFAULT_SETTINGS.sections },
].flatMap(({ name, fixture, sections }) =>
  PAGE_SIZES.map((pageSize) => ({ name, fixture, sections, pageSize })),
);

type Line = { y: number; text: string };

async function pageLines(pdf: Uint8Array): Promise<Line[][]> {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    return await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + FIRST_PAGE);
        const { items } = await page.getTextContent();
        return items.flatMap((item) =>
          "str" in item && item.str.trim() !== ""
            ? [{ y: Number(item.transform[Y]), text: item.str.trim() }]
            : [],
        );
      }),
    );
  } finally {
    await task.destroy();
  }
}

function layoutProblems(pages: Line[][], headings: Set<string>): string[] {
  return pages.flatMap((items, index) => {
    const page = index + FIRST_PAGE;
    if (items.length === 0) {
      return [`page ${page} is empty`];
    }
    const ys = items.map((item) => item.y).toSorted((a, b) => b - a);
    const problems = ys.flatMap((y, at) => {
      const gap = (ys[at - 1] ?? y) - y;
      return gap > SAME_LINE_PT && gap < MIN_LINE_GAP_PT
        ? [`page ${page}: lines ${gap.toFixed(1)} pt apart`]
        : [];
    });
    const lowest = ys.at(-1) ?? 0;
    const lastLine = items.filter(
      (item) => Math.abs(item.y - lowest) < SAME_LINE_PT,
    );
    if (
      page < pages.length &&
      lastLine.some((item) => headings.has(item.text))
    ) {
      problems.push(`page ${page} ends with a heading`);
    }
    return problems;
  });
}

beforeAll(() => {
  // Node can't fetch the browser's /fonts/… URLs, so read the same files.
  Font.register({
    family: FONT_FAMILY,
    fonts: FONT_FILES.map(({ fontWeight, src }) => ({
      fontWeight,
      src: fileURLToPath(new URL(`.${src}`, `${PUBLIC_DIR.href}/`)),
    })),
  });
  Font.registerHyphenationCallback((word) => [word]);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("page breaks", () => {
  it.each(cases)(
    "$name on $pageSize: no empty page, overlap or heading at a page end",
    { timeout: SLOW_SWEEP_MS },
    async ({ fixture, sections, pageSize }) => {
      const base = fixtures[`/tests/fixtures/${fixture}.json`] ?? {};
      const settings = { ...DEFAULT_SETTINGS, pageSize, sections };
      const warn = vi.spyOn(console, "warn");
      const steps = Array.from({ length: STEPS }, async (_, step) => {
        const filler = Array(step * WORDS_PER_STEP).fill(FILLER_WORD);
        const resume = {
          ...base,
          basics: {
            ...base.basics,
            summary: [base.basics?.summary ?? "", ...filler].join(" "),
          },
        };
        const headings = new Set(
          resumeContent(resume, settings).sections.map((section) =>
            section.title.toLocaleUpperCase(),
          ),
        );
        const pdf = await renderToBuffer(
          <DefaultTemplate resume={resume} settings={settings} />,
        );
        return layoutProblems(await pageLines(pdf), headings).map(
          (problem) => `step ${step}: ${problem}`,
        );
      });
      const problems = (await Promise.all(steps)).flat();
      expect(problems).toEqual([]);
      expect(warn).not.toHaveBeenCalled();
    },
  );
});
