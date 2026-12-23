import modernImage from "#/features/landing/images/cv-en-640.webp";
import classicImage from "#/features/landing/images/template-classic-640.webp";
import type { CvSectionId } from "#/features/resume/constants";
import type {
  FontSize,
  PageSize,
  Spacing,
  TemplateId,
} from "#/features/resume/settings-schema";
import { BODY_SIZE_PT } from "#/features/templates/constants";
import { m } from "#/paraglide/messages.js";

export const TEMPLATE_OPTIONS = [
  { value: "default", title: m.design_template_modern, image: modernImage },
  { value: "classic", title: m.design_template_classic, image: classicImage },
] as const satisfies readonly {
  value: TemplateId;
  title: () => string;
  image: string;
}[];
export const TEMPLATE_IMAGE_WIDTH = 640;
export const TEMPLATE_IMAGE_HEIGHT = 828;

export const FONT_SIZE_OPTIONS = [
  {
    value: "small",
    title: m.design_font_size_small,
    points: BODY_SIZE_PT.small,
  },
  {
    value: "normal",
    title: m.design_font_size_normal,
    points: BODY_SIZE_PT.normal,
  },
  {
    value: "large",
    title: m.design_font_size_large,
    points: BODY_SIZE_PT.large,
  },
] as const satisfies readonly {
  value: FontSize;
  title: () => string;
  points: number;
}[];

export const SPACING_OPTIONS = [
  { value: "compact", title: m.design_spacing_compact },
  { value: "normal", title: m.design_spacing_normal },
  { value: "roomy", title: m.design_spacing_roomy },
] as const satisfies readonly { value: Spacing; title: () => string }[];

export const PAGE_SIZE_OPTIONS = [
  {
    value: "LETTER",
    title: m.design_letter_title,
    dimensions: m.design_letter_dimensions,
    regions: m.design_letter_regions,
  },
  {
    value: "A4",
    title: m.design_a4_title,
    dimensions: m.design_a4_dimensions,
    regions: m.design_a4_regions,
  },
] as const satisfies readonly {
  value: PageSize;
  title: () => string;
  dimensions: () => string;
  regions: () => string;
}[];

export const SECTION_NAMES = {
  summary: m.design_section_summary,
  skills: m.design_section_skills,
  experience: m.design_section_experience,
  projects: m.design_section_projects,
  education: m.design_section_education,
  certificates: m.design_section_certificates,
} as const satisfies Record<CvSectionId, () => string>;

export const PEEK_SNAP_POINT = 0.45;
export const FULL_SNAP_POINT = 1;
