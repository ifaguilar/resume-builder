import { cvLanguageSample } from "#/features/design/cv-language-sample";
import { CV_LANGUAGES } from "#/features/languages/constants";
import type { CvLanguage } from "#/features/languages/constants";
import { languageName } from "#/features/languages/language-name";
import { ACCENT_COLORS } from "#/features/resume/constants";
import type { CvSectionId } from "#/features/resume/constants";
import type {
  FontSize,
  PageSize,
  Spacing,
  TemplateId,
} from "#/features/resume/settings-schema";
import modernImage from "#/features/sample/images/cv-en-640.webp";
import classicImage from "#/features/sample/images/cv-en-classic-640.webp";
import { BODY_SIZE_PT } from "#/features/templates/constants";
import { m } from "#/paraglide/messages.js";

export type CardOption<T extends string> = {
  value: T;
  title: () => string;
  details?: () => string[];
  lang?: string;
  image?: string;
};

export const TEMPLATE_OPTIONS = [
  { value: "modern", title: m.design_template_modern, image: modernImage },
  { value: "classic", title: m.design_template_classic, image: classicImage },
] as const satisfies readonly CardOption<TemplateId>[];
export const TEMPLATE_IMAGE_WIDTH = 640;
export const TEMPLATE_IMAGE_HEIGHT = 828;

export const CV_LANGUAGE_OPTIONS: readonly CardOption<CvLanguage>[] =
  CV_LANGUAGES.map((language) => ({
    value: language,
    lang: language,
    title: () => languageName(language),
    details: () => [cvLanguageSample(language)],
  }));

export const ACCENT_OPTIONS = [
  { value: ACCENT_COLORS.purple, title: m.design_accent_purple },
  { value: ACCENT_COLORS.blue, title: m.design_accent_blue },
  { value: ACCENT_COLORS.teal, title: m.design_accent_teal },
  { value: ACCENT_COLORS.green, title: m.design_accent_green },
  { value: ACCENT_COLORS.orange, title: m.design_accent_orange },
  { value: ACCENT_COLORS.red, title: m.design_accent_red },
  { value: ACCENT_COLORS.slate, title: m.design_accent_slate },
] as const satisfies readonly { value: string; title: () => string }[];
export const CUSTOM_ACCENT = "custom";

export const FONT_SIZE_OPTIONS = [
  {
    value: "small",
    title: m.design_font_size_small,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.small })],
  },
  {
    value: "normal",
    title: m.design_font_size_normal,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.normal })],
  },
  {
    value: "large",
    title: m.design_font_size_large,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.large })],
  },
] as const satisfies readonly CardOption<FontSize>[];

export const SPACING_OPTIONS = [
  { value: "compact", title: m.design_spacing_compact },
  { value: "normal", title: m.design_spacing_normal },
  { value: "roomy", title: m.design_spacing_roomy },
] as const satisfies readonly CardOption<Spacing>[];

export const PAGE_SIZE_OPTIONS = [
  {
    value: "LETTER",
    title: m.design_letter_title,
    details: () => [m.design_letter_dimensions(), m.design_letter_regions()],
  },
  {
    value: "A4",
    title: m.design_a4_title,
    details: () => [m.design_a4_dimensions(), m.design_a4_regions()],
  },
] as const satisfies readonly CardOption<PageSize>[];

export const SECTION_NAMES = {
  summary: m.design_section_summary,
  skills: m.design_section_skills,
  experience: m.design_section_experience,
  projects: m.design_section_projects,
  education: m.design_section_education,
  certificates: m.design_section_certificates,
} as const satisfies Record<CvSectionId, () => string>;

export const SHORT_SCREEN_QUERY = "(max-height: 30rem)";
export const PEEK_SNAP_POINT = 0.45;
export const FULL_SNAP_POINT = 1;
