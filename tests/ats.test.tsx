import { fileURLToPath } from "node:url";

import { Font, renderToBuffer } from "@react-pdf/renderer";
import { getDocument, OPS } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeAll, describe, expect, it } from "vitest";

import {
  findDetachedBullets,
  findMissingWords,
  findSplitWords,
} from "#/features/ats/ats-checks";
import { LINE_BREAK } from "#/features/ats/constants";
import {
  extractText,
  pagesToText,
  pagesToWords,
} from "#/features/ats/extract-text";
import { expectedWords } from "#/features/ats/resume-words";
import {
  FONT_SIZES,
  PAGE_SIZES,
  SPACINGS,
  TEMPLATE_IDS,
} from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { PageSize, Settings } from "#/features/resume/settings-schema";
import {
  ACCENT_ON_TEXT,
  BODY_SIZE_PT,
  CONTACT_SEPARATOR,
} from "#/features/templates/constants";
import { FONT_FAMILY, FONT_FILES } from "#/features/templates/fonts/constants";
import { loadMeasureFont } from "#/features/templates/fonts/measure-text";
import { ResumeDocument } from "#/features/templates/resume-document";

const PUBLIC_DIR = new URL("../public", import.meta.url);
const FIXTURE_NAME = /([^/]+)\.json$/;
const MULTI_PAGE_FIXTURE = "senior";
const MULTI_PAGE_FIXTURE_PATH = `/tests/fixtures/${MULTI_PAGE_FIXTURE}.json`;
const SAMPLE_PATH = "/src/features/sample/sample-resume.json";

const CUSTOM_SECTIONS: Settings["sections"] = [
  { id: "summary", visible: true },
  { id: "certificates", visible: true, title: "Licenses" },
  { id: "education", visible: true },
  { id: "skills", visible: true },
  { id: "experience", visible: true, title: "Work History" },
  { id: "projects", visible: false },
];

const CUSTOM_ACCENT_COLOR = "#c0392b";
const MARKDOWN_LINK = "https://go.dev/";
const FIRST_PAGE = 1;
const ARROW_SUMMARY = "Moved billing -> payments";
const BODY_TEXT = "Platform";
const LAST_BULLET = "Hired";
const X = 4;
const Y = 5;
const MULTI_CHARACTER = /^.{2,}$/u;

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

function renderPdf(resume: Resume, settings: Settings) {
  return renderToBuffer(<ResumeDocument resume={resume} settings={settings} />);
}

async function renderPages(resume: Resume, settings: Settings) {
  return extractText(await renderPdf(resume, settings));
}

async function drawnColors(pdf: Uint8Array) {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    const pages = await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + FIRST_PAGE);
        const { fnArray, argsArray } = await page.getOperatorList();
        return fnArray.map((fn, at) => ({ fn, color: argsArray[at]?.[0] }));
      }),
    );
    const colorsOf = (operator: number) =>
      new Set<unknown>(
        pages
          .flat()
          .flatMap(({ fn, color }) => (fn === operator ? [color] : [])),
      );
    return {
      fills: colorsOf(OPS.setFillRGBColor),
      strokes: colorsOf(OPS.setStrokeRGBColor),
    };
  } finally {
    await task.destroy();
  }
}

async function findText(pdf: Uint8Array, text: string) {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    const page = await document.getPage(FIRST_PAGE);
    const { items } = await page.getTextContent();
    return items.flatMap((item) =>
      "str" in item && item.str === text ? [item] : [],
    )[0];
  } finally {
    await task.destroy();
  }
}

async function textHeight(pdf: Uint8Array, text: string) {
  return (await findText(pdf, text))?.height;
}

async function textBottom(pdf: Uint8Array, text: string) {
  return Number((await findText(pdf, text))?.transform[Y]);
}

async function textLeft(pdf: Uint8Array, text: string) {
  return Number((await findText(pdf, text))?.transform[X]);
}

function glyphTexts(glyphs: unknown): string[] {
  if (!Array.isArray(glyphs)) {
    return [];
  }
  return glyphs.flatMap((glyph: unknown) =>
    typeof glyph === "object" &&
    glyph !== null &&
    "unicode" in glyph &&
    typeof glyph.unicode === "string"
      ? [glyph.unicode]
      : [],
  );
}

async function drawnGlyphTexts(pdf: Uint8Array): Promise<string[]> {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    const pages = await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + FIRST_PAGE);
        const { fnArray, argsArray } = await page.getOperatorList();
        return fnArray.flatMap((fn, at) =>
          fn === OPS.showText ? glyphTexts(argsArray[at]?.[0]) : [],
        );
      }),
    );
    return pages.flat();
  } finally {
    await task.destroy();
  }
}

async function linkTargets(pdf: Uint8Array): Promise<unknown[]> {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    const document = await task.promise;
    const pages = await Promise.all(
      Array.from({ length: document.numPages }, async (_, index) => {
        const page = await document.getPage(index + FIRST_PAGE);
        const annotations: { url?: unknown }[] = await page.getAnnotations();
        return annotations.map((annotation) => annotation.url);
      }),
    );
    return pages.flat();
  } finally {
    await task.destroy();
  }
}

async function readTextLayer(resume: Resume, settings: Settings) {
  const pages = await renderPages(resume, settings);
  const expected = expectedWords(resume, settings);
  const extracted = pagesToWords(pages);
  return {
    findings: [
      ...findSplitWords(expected, extracted),
      ...findMissingWords(expected, extracted),
      ...findDetachedBullets(pages),
    ],
    text: pagesToText(pages),
  };
}

function snapshotPath(
  templateId: Settings["templateId"],
  name: string,
  pageSize: PageSize,
): string {
  return `./__snapshots__/ats/${templateId}/${name}-${pageSize.toLowerCase()}.txt`;
}

beforeAll(async () => {
  Font.register({
    family: FONT_FAMILY,
    fonts: FONT_FILES.map(({ fontWeight, fontStyle, src }) => ({
      fontWeight,
      fontStyle,
      src: fileURLToPath(new URL(`.${src}`, `${PUBLIC_DIR.href}/`)),
    })),
  });
  Font.registerHyphenationCallback((word) => [word]);
  await loadMeasureFont();
});

describe.each(TEMPLATE_IDS)("%s template text layer", (templateId) => {
  const defaults: Settings = { ...DEFAULT_SETTINGS, templateId };
  const cases = Object.entries(fixtures).flatMap(([path, resume]) =>
    PAGE_SIZES.map(
      (pageSize) =>
        [path.match(FIXTURE_NAME)?.[1] ?? path, pageSize, resume] as const,
    ),
  );

  const sizedCases = cases.flatMap(([name, pageSize, resume]) =>
    FONT_SIZES.flatMap((fontSize) =>
      SPACINGS.map(
        (spacing) => [name, pageSize, fontSize, spacing, resume] as const,
      ),
    ),
  );

  it.each(cases)(
    "%s on %s reads every word whole and in order",
    async (name, pageSize, resume) => {
      const { findings, text } = await readTextLayer(resume, {
        ...defaults,
        pageSize,
      });
      expect(findings).toEqual([]);
      await expect(text).toMatchFileSnapshot(
        snapshotPath(templateId, name, pageSize),
      );
    },
  );

  it.each(sizedCases)(
    "%s on %s at the %s font size with %s spacing reads every word and ends no line with a contact separator",
    async (_name, pageSize, fontSize, spacing, resume) => {
      const { findings, text } = await readTextLayer(resume, {
        ...defaults,
        pageSize,
        fontSize,
        spacing,
      });
      expect(findings).toEqual([]);
      expect(
        text
          .split(LINE_BREAK)
          .filter((line) => line.endsWith(CONTACT_SEPARATOR)),
      ).toEqual([]);
    },
  );

  it.each(PAGE_SIZES)(
    "each font size draws the body at its own size on %s",
    async (pageSize) => {
      const heights = await Promise.all(
        FONT_SIZES.map(async (fontSize) =>
          textHeight(
            await renderPdf(
              { basics: { summary: BODY_TEXT } },
              { ...defaults, pageSize, fontSize },
            ),
            BODY_TEXT,
          ),
        ),
      );
      expect(heights).toEqual(
        FONT_SIZES.map((fontSize) => BODY_SIZE_PT[fontSize]),
      );
    },
  );

  it.each(PAGE_SIZES)(
    "keeps the left margin at every font size on %s",
    async (pageSize) => {
      const lefts = await Promise.all(
        FONT_SIZES.map(async (fontSize) =>
          textLeft(
            await renderPdf(
              { basics: { summary: BODY_TEXT } },
              { ...defaults, pageSize, fontSize },
            ),
            BODY_TEXT,
          ),
        ),
      );
      expect(new Set(lefts).size).toBe(1);
    },
  );

  it.each(PAGE_SIZES)(
    "spacing never moves a line wrap on %s",
    async (pageSize) => {
      const texts = await Promise.all(
        SPACINGS.map(async (spacing) =>
          (
            await renderPages(fixtures[MULTI_PAGE_FIXTURE_PATH] ?? {}, {
              ...defaults,
              pageSize,
              spacing,
            })
          ).flatMap((page) => page.lines),
        ),
      );
      expect(texts[0]?.length).toBeGreaterThan(1);
      expect(texts[0]).toEqual(texts[1]);
      expect(texts[2]).toEqual(texts[1]);
    },
  );

  it.each(PAGE_SIZES)(
    "each roomier spacing pushes the last line further down on %s",
    async (pageSize) => {
      const bottoms = await Promise.all(
        SPACINGS.map(async (spacing) =>
          textBottom(
            await renderPdf(
              { work: [{ name: "Acme", highlights: ["Led", LAST_BULLET] }] },
              { ...defaults, pageSize, spacing },
            ),
            LAST_BULLET,
          ),
        ),
      );
      const [compact = 0, normal = 0, roomy = 0] = bottoms;
      expect(compact).toBeGreaterThan(normal);
      expect(normal).toBeGreaterThan(roomy);
    },
  );

  it.each(PAGE_SIZES)(
    `${MULTI_PAGE_FIXTURE} with custom sections on %s reads every word`,
    async (pageSize) => {
      const { findings, text } = await readTextLayer(
        fixtures[MULTI_PAGE_FIXTURE_PATH] ?? {},
        { ...defaults, pageSize, sections: CUSTOM_SECTIONS },
      );
      expect(findings).toEqual([]);
      await expect(text).toMatchFileSnapshot(
        snapshotPath(
          templateId,
          `${MULTI_PAGE_FIXTURE}-custom-sections`,
          pageSize,
        ),
      );
    },
  );

  it.each(PAGE_SIZES)(
    `${MULTI_PAGE_FIXTURE} with a custom accent color on %s draws it and keeps the text`,
    async (pageSize) => {
      const resume = fixtures[MULTI_PAGE_FIXTURE_PATH] ?? {};
      const settings = { ...defaults, pageSize };
      const custom = { ...settings, accentColor: CUSTOM_ACCENT_COLOR };
      const pdf = await renderPdf(resume, custom);
      const drawn = await drawnColors(pdf);
      expect({
        fills: drawn.fills.has(CUSTOM_ACCENT_COLOR),
        strokes: drawn.strokes.has(CUSTOM_ACCENT_COLOR),
      }).toEqual({
        fills: ACCENT_ON_TEXT[templateId],
        strokes: !ACCENT_ON_TEXT[templateId],
      });
      const { fills, strokes } = await drawnColors(
        await renderPdf(resume, settings),
      );
      expect([...fills, ...strokes]).not.toContain(CUSTOM_ACCENT_COLOR);
      expect(pagesToText(await extractText(pdf))).toBe(
        pagesToText(await renderPages(resume, settings)),
      );
    },
  );

  it.each(PAGE_SIZES)(
    `${MULTI_PAGE_FIXTURE} keeps its Markdown link clickable on %s`,
    async (pageSize) => {
      const pdf = await renderPdf(fixtures[MULTI_PAGE_FIXTURE_PATH] ?? {}, {
        ...defaults,
        pageSize,
      });
      expect(await linkTargets(pdf)).toContain(MARKDOWN_LINK);
    },
  );

  it("draws one glyph per character, so an arrow stays two characters", async () => {
    const pdf = await renderPdf(
      { basics: { summary: ARROW_SUMMARY } },
      defaults,
    );
    expect(await drawnGlyphTexts(pdf)).not.toContainEqual(
      expect.stringMatching(MULTI_CHARACTER),
    );
  });

  it("prints summary and project lists with their markers, in order", async () => {
    const text = pagesToText(
      await renderPages(
        {
          basics: {
            summary: "Engineer\n- Cut costs\n- Hired\n3. Third\n4. Fourth",
          },
          projects: [{ name: "Tool", description: "CLI\n1. Fast\n2. Small" }],
        },
        defaults,
      ),
    );
    expect(text).toMatch(
      /Engineer\s+•\s*Cut costs\s+•\s*Hired\s+3\.\s*Third\s+4\.\s*Fourth[\s\S]*CLI\s+1\.\s*Fast\s+2\.\s*Small/u,
    );
  });

  it("extracts the same text from one buffer twice", async () => {
    const pdf = new Uint8Array(
      await renderPdf(fixtures[MULTI_PAGE_FIXTURE_PATH] ?? {}, defaults),
    );
    const first = await extractText(pdf);
    expect(await extractText(pdf)).toEqual(first);
  });

  it.each(PAGE_SIZES)(
    `${MULTI_PAGE_FIXTURE} runs past one page on %s`,
    async (pageSize) => {
      const resume = fixtures[MULTI_PAGE_FIXTURE_PATH];
      expect(resume).toBeDefined();
      const pages = await renderPages(resume ?? {}, {
        ...defaults,
        pageSize,
      });
      expect(pages.length).toBeGreaterThan(1);
    },
  );

  it.each(PAGE_SIZES)(
    "the sample resume fits on one page on %s",
    async (pageSize) => {
      const resume = fixtures[SAMPLE_PATH];
      expect(resume).toBeDefined();
      const pages = await renderPages(resume ?? {}, {
        ...defaults,
        pageSize,
      });
      expect(pages).toHaveLength(1);
    },
  );
});
