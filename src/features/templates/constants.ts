import { DEFAULT_FONT_SIZE } from "#/features/resume/constants";
import type {
  FontSize,
  PageSize,
  TemplateId,
} from "#/features/resume/settings-schema";
import { PDF_FONT_FEATURES } from "#/features/templates/fonts/constants";

export const PDF_WORKER_FAILED = "The PDF worker failed";

export const BODY_SIZE_PT = {
  small: 9,
  normal: 10,
  large: 11,
} satisfies Record<FontSize, number>;
export const TEXT_XS_REM = 0.75;
export const PAGE_PT_PER_REM = BODY_SIZE_PT[DEFAULT_FONT_SIZE] / TEXT_XS_REM;

export const PAGE_WIDTH_PT = {
  LETTER: 612,
  A4: 595.28,
} satisfies Record<PageSize, number>;
export const CONTACT_ROW_SLACK_PT = 0.5;

export const BULLET = "•";
export const NUMBER_MARKER_SUFFIX = ".";
export const CONTACT_SEPARATOR = "·";
export const ASIDE_SEPARATOR = ` ${CONTACT_SEPARATOR} `;
export const DATE_RANGE_SEPARATOR = " - ";
export const LIST_SEPARATOR = ", ";
export const PLACE_SEPARATOR = ", ";
export const LABEL_SUFFIX = ": ";
export const DOCUMENT_TITLE_SEPARATOR = " ";
export const TEL_PREFIX = "tel:";

export const PDF_DATE_FEATURES = { ...PDF_FONT_FEATURES, tnum: 1 };

export const ACCENT_ON_TEXT = {
  default: true,
  classic: false,
} satisfies Record<TemplateId, boolean>;
export const MIN_HEADING_CONTRAST = 4.5;
export const SRGB_CHANNEL_MAX = 255;
export const SRGB_LINEAR_LIMIT = 0.04045;
export const SRGB_LINEAR_DIVISOR = 12.92;
export const SRGB_GAMMA_OFFSET = 0.055;
export const SRGB_GAMMA_DIVISOR = 1.055;
export const SRGB_GAMMA = 2.4;
const RED_WEIGHT = 0.2126;
const GREEN_WEIGHT = 0.7152;
const BLUE_WEIGHT = 0.0722;
export const LUMINANCE_WEIGHTS = [
  RED_WEIGHT,
  GREEN_WEIGHT,
  BLUE_WEIGHT,
] as const;
export const CONTRAST_FLARE = 0.05;
export const WHITE_LUMINANCE = 1;
export const HEX_RADIX = 16;
export const HEX_CHANNEL_LENGTH = 2;
