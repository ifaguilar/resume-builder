import { fileURLToPath } from "node:url";

import { Font, renderToBuffer } from "@react-pdf/renderer";
import { beforeAll, expect, it } from "vitest";

import { findMissingWords, findSplitWords } from "#/features/ats/ats-checks";
import { pagesToWords } from "#/features/ats/extract-text";
import { expectedWords } from "#/features/ats/resume-words";
import { TEMPLATE_IDS } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { FONT_FAMILY, FONT_FILES } from "#/features/templates/fonts/constants";
import { ResumeDocument } from "#/features/templates/resume-document";
import { extractText } from "#tests/open-pdf";

const PUBLIC_DIR = new URL("../public", import.meta.url);

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

beforeAll(() => {
  Font.register({
    family: FONT_FAMILY,
    fonts: FONT_FILES.map(({ fontWeight, fontStyle, src }) => ({
      fontWeight,
      fontStyle,
      src: fileURLToPath(new URL(`.${src}`, `${PUBLIC_DIR.href}/`)),
    })),
  });
  Font.registerHyphenationCallback((word) => [word]);
});

async function findings(resume: Resume, settings: Settings) {
  const pdf = await renderToBuffer(
    <ResumeDocument resume={resume} settings={settings} />,
  );
  const extracted = pagesToWords(await extractText(pdf));
  const expected = expectedWords(resume, settings);
  return [
    ...findSplitWords(expected, extracted),
    ...findMissingWords(expected, extracted),
  ];
}

it.each(TEMPLATE_IDS)(
  "keeps every later PDF's text after accented names were rendered with the %s template",
  async (templateId) => {
    const settings = { ...DEFAULT_SETTINGS, templateId };
    const resumes = Object.values(fixtures);
    const accentedFirst = [
      ...resumes.filter((resume) => resume.meta?.language),
      ...resumes.filter((resume) => !resume.meta?.language),
    ];
    const all = await accentedFirst.reduce<
      Promise<Awaited<ReturnType<typeof findings>>>
    >(
      async (previous, resume) => [
        ...(await previous),
        ...(await findings(resume, settings)),
      ],
      Promise.resolve([]),
    );
    expect(all).toEqual([]);
  },
);
