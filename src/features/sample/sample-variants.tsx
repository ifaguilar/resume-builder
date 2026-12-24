import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

import { Font, renderToBuffer } from "@react-pdf/renderer";

import { CV_IMAGE_WIDTHS, SMALL_CV_WIDTH } from "#/features/landing/constants";
import type { CvLanguage } from "#/features/languages/constants";
import {
  ACCENT_COLORS,
  DEFAULT_ACCENT_COLOR,
  DEFAULT_TEMPLATE_ID,
} from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { PageSize, TemplateId } from "#/features/resume/settings-schema";
import sample from "#/features/sample/sample-resume.json";
import { FONT_FAMILY, FONT_FILES } from "#/features/templates/fonts/constants";
import { loadMeasureFont } from "#/features/templates/fonts/measure-text";
import { ResumeDocument } from "#/features/templates/resume-document";

const PDF_DATE = /\(D:\d{14}Z\)/g;
const BLANK_DATE = "(D:)";
const PDF_ID = /\/ID \[<[\da-f]+> <[\da-f]+>\]/g;
const BLANK_ID = "/ID []";

type SampleVariant = {
  name: string;
  language: CvLanguage;
  accentColor: string;
  pageSize: PageSize;
  templateId: TemplateId;
  widths: readonly number[];
};

export const SAMPLE_VARIANTS: readonly SampleVariant[] = [
  {
    name: "cv-en",
    language: "en",
    accentColor: DEFAULT_ACCENT_COLOR,
    pageSize: "LETTER",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "cv-es",
    language: "es",
    accentColor: DEFAULT_ACCENT_COLOR,
    pageSize: "LETTER",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "cv-fr",
    language: "fr",
    accentColor: DEFAULT_ACCENT_COLOR,
    pageSize: "LETTER",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "cv-de",
    language: "de",
    accentColor: DEFAULT_ACCENT_COLOR,
    pageSize: "LETTER",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "cv-es-teal",
    language: "es",
    accentColor: ACCENT_COLORS.teal,
    pageSize: "LETTER",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "cv-es-teal-a4",
    language: "es",
    accentColor: ACCENT_COLORS.teal,
    pageSize: "A4",
    templateId: DEFAULT_TEMPLATE_ID,
    widths: CV_IMAGE_WIDTHS,
  },
  {
    name: "template-classic",
    language: "en",
    accentColor: DEFAULT_ACCENT_COLOR,
    pageSize: "LETTER",
    templateId: "classic",
    widths: [SMALL_CV_WIDTH],
  },
];

export const EDITOR_IMAGES = [
  "editor-light",
  "editor-dark",
  "editor-phone-light",
  "editor-phone-dark",
] as const;

export async function registerSampleFonts(publicDir: URL): Promise<void> {
  Font.register({
    family: FONT_FAMILY,
    fonts: FONT_FILES.map(({ fontWeight, fontStyle, src }) => ({
      fontWeight,
      fontStyle,
      src: fileURLToPath(new URL(`.${src}`, `${publicDir.href}/`)),
    })),
  });
  Font.registerHyphenationCallback((word) => [word]);
  await loadMeasureFont();
}

export function renderSampleVariant({
  language,
  accentColor,
  pageSize,
  templateId,
}: SampleVariant): Promise<Buffer> {
  const resume: Resume = { ...sample, meta: { language } };
  return renderToBuffer(
    <ResumeDocument
      resume={resume}
      settings={{ ...DEFAULT_SETTINGS, accentColor, pageSize, templateId }}
    />,
  );
}

export function pdfFingerprint(pdf: Uint8Array): string {
  const text = Buffer.from(pdf)
    .toString("latin1")
    .replace(PDF_DATE, BLANK_DATE)
    .replace(PDF_ID, BLANK_ID);
  return createHash("sha256").update(text, "latin1").digest("hex");
}
