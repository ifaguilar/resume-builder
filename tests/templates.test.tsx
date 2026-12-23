import { fileURLToPath } from "node:url";

import { Font, renderToBuffer } from "@react-pdf/renderer";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { PAGE_SIZES, TEMPLATE_IDS } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import { FONT_FAMILY, FONT_FILES } from "#/features/templates/fonts/constants";
import { loadMeasureFont } from "#/features/templates/fonts/measure-text";
import { ResumeDocument } from "#/features/templates/resume-document";

const PDF_SIGNATURE = "%PDF";
const PUBLIC_DIR = new URL("../public", import.meta.url);
const SENIOR_FIXTURE_PATH = "/tests/fixtures/senior.json";
const CUSTOM_ACCENT_COLOR = "#c0392b";
const ITALIC_FONT = "Inter-Italic";
const SEMIBOLD_ITALIC_FONT = "Inter-SemiBoldItalic";

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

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

afterEach(() => {
  vi.restoreAllMocks();
});

describe.each(TEMPLATE_IDS)("%s template", (templateId) => {
  const defaults = { ...DEFAULT_SETTINGS, templateId };
  const cases = [
    ...Object.entries(fixtures),
    ["empty", {}] as const,
    ["empty Spanish", { meta: { language: "es" } }] as const,
    ["empty French", { meta: { language: "fr" } }] as const,
    ["empty German", { meta: { language: "de" } }] as const,
  ].flatMap(([name, resume]) =>
    PAGE_SIZES.map(
      (pageSize) =>
        [name, pageSize, resume, DEFAULT_SETTINGS.accentColor] as const,
    ),
  );
  const colorCases = PAGE_SIZES.map(
    (pageSize) =>
      [
        "senior with a custom accent color",
        pageSize,
        fixtures[SENIOR_FIXTURE_PATH] ?? {},
        CUSTOM_ACCENT_COLOR,
      ] as const,
  );

  it.each([...cases, ...colorCases])(
    "renders %s on %s without warnings or errors",
    async (_name, pageSize, resume, accentColor) => {
      const warn = vi.spyOn(console, "warn");
      const error = vi.spyOn(console, "error");
      const pdf = await renderToBuffer(
        <ResumeDocument
          resume={resume}
          settings={{ ...defaults, pageSize, accentColor }}
        />,
      );
      expect(pdf.subarray(0, PDF_SIGNATURE.length).toString()).toBe(
        PDF_SIGNATURE,
      );
      expect(warn).not.toHaveBeenCalled();
      expect(error).not.toHaveBeenCalled();
    },
  );

  it.each([
    ["*halved*", ITALIC_FONT],
    ["***halved***", SEMIBOLD_ITALIC_FONT],
  ])("embeds Inter's italic for %s", async (markdown, fontName) => {
    const pdf = await renderToBuffer(
      <ResumeDocument
        resume={{
          work: [{ name: "Acme", highlights: [`It ${markdown} costs`] }],
        }}
        settings={defaults}
      />,
    );
    expect(pdf.toString("latin1")).toContain(fontName);
  });

  it("embeds no italic font when nothing is italic", async () => {
    const pdf = await renderToBuffer(
      <ResumeDocument
        resume={{
          work: [{ name: "Acme", highlights: ["It **halved** costs"] }],
        }}
        settings={defaults}
      />,
    );
    expect(pdf.toString("latin1")).not.toContain(ITALIC_FONT);
  });
});
