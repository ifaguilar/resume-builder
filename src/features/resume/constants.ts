import { m } from "#/paraglide/messages.js";

export const JSON_RESUME_SCHEMA_VERSION = "1.11.0";

export const PARTIAL_DATE_PATTERN =
  /^([1-2][0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])|[1-2][0-9]{3}-(0[1-9]|1[0-2])|[1-2][0-9]{3})$/;

export const FULL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
export const DATE_PART_SEPARATOR = "-";
export const DATE_RANGE_YEARS = 100;

export const WARNING_MESSAGES = {
  email: () => m.resume_warning_email(),
  url: () => m.resume_warning_url(),
  date: () => m.resume_warning_date(),
  nonexistentDate: () => m.resume_warning_nonexistent_date(),
  futureDate: () => m.resume_warning_future_date(),
  endBeforeStart: () => m.resume_warning_end_before_start(),
  expiryBeforeDate: () => m.resume_warning_expiry_before_date(),
  dateTooOld: () => m.resume_warning_date_too_old({ years: DATE_RANGE_YEARS }),
  dateTooFar: () => m.resume_warning_date_too_far({ years: DATE_RANGE_YEARS }),
  location: () => m.resume_warning_location(),
  markdownBlock: () => m.resume_warning_markdown_block(),
  markdownHeading: () => m.resume_warning_markdown_heading(),
  text: () => m.resume_warning_text(),
  list: () => m.resume_warning_list(),
  fields: () => m.resume_warning_fields(),
  skill: () => m.resume_warning_skill(),
  yesOrNo: () => m.resume_warning_yes_or_no(),
  notAnObject: () => m.resume_warning_not_an_object(),
  unknownKey: (key: string) => m.resume_warning_unknown_key({ key }),
} as const;

export const STRONG_MARK = "**";
export const EMPHASIS_MARK = "*";
export const STRONG_EMPHASIS_MARK = "***";
export const WORD_CHARACTER = /[\p{L}\p{M}\p{N}]/u;
export const ALLOWED_LINK = /^(?:https?|mailto):/i;
export const HARD_BREAK = "\n";
export const MARKDOWN_SPECIAL = /[\\*[\]<`]/g;
export const LINK_URL_SPECIAL = /[\s()<>]/g;

export const MARKDOWN_BLOCK_LINE =
  /^ {0,3}(?:#{1,6}(?:\s|$)|[-*+]\s|\d{1,9}[.)]\s|\|)/m;
export const MARKDOWN_HEADING_LINE = /^ {0,3}(?:#{1,6}(?:\s|$)|\|)/m;
export const BULLET_LINE = /^( {0,3})([-*+])(\s+)(.*)$/;
export const NUMBER_LINE = /^( {0,3})(\d{1,9})([.)])(\s+)(.*)$/;
export const BULLET_MARKER = "- ";
export const NUMBER_SUFFIX = ". ";

export const EMPLOYMENT_TYPES = [
  "full-time",
  "part-time",
  "contract",
  "freelance",
  "internship",
  "temporary",
] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const CEFR_FRAMEWORK = "CEFR";
export const CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export type CefrLevel = (typeof CEFR_LEVELS)[number];

export const CAREER_BREAK_TYPE = "career-break";

export const HTTPS_PREFIX = "https://";
export const MAILTO_PREFIX = "mailto:";

export const LOCATION_PART_KEYS = [
  "address",
  "city",
  "region",
  "postalCode",
  "countryCode",
] as const;
export const LOCATION_PART_SEPARATOR = ", ";

export const CV_SECTION_IDS = [
  "summary",
  "skills",
  "experience",
  "projects",
  "education",
  "certificates",
] as const;
export type CvSectionId = (typeof CV_SECTION_IDS)[number];
export const OPTIONAL_SECTION_IDS = [
  "work",
  "projects",
  "education",
  "languages",
  "certificates",
] as const;
export type OptionalSectionId = (typeof OPTIONAL_SECTION_IDS)[number];
export const OPTIONAL_CV_SECTIONS = {
  work: "experience",
  projects: "projects",
  education: "education",
  languages: undefined,
  certificates: "certificates",
} as const satisfies Record<OptionalSectionId, CvSectionId | undefined>;
export const BACKGROUND_SECTION_IDS = [
  "work",
  "education",
] as const satisfies readonly OptionalSectionId[];
export type BackgroundSectionId = (typeof BACKGROUND_SECTION_IDS)[number];
export const FIXED_SECTION_ID = "summary" satisfies CvSectionId;

export const TEMPLATE_IDS = ["modern", "classic"] as const;
export const DEFAULT_TEMPLATE_ID = TEMPLATE_IDS[0];
export const RENAMED_TEMPLATE_IDS: ReadonlyMap<
  unknown,
  (typeof TEMPLATE_IDS)[number]
> = new Map([["default", "modern"]]);
export const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;
export const ACCENT_COLORS = {
  purple: "#7e22ce",
  blue: "#1d4ed8",
  teal: "#0f766e",
  green: "#15803d",
  orange: "#c2410c",
  red: "#b91c1c",
  slate: "#334155",
} as const;
export const DEFAULT_ACCENT_COLOR = ACCENT_COLORS.purple;
export const PAGE_SIZES = ["LETTER", "A4"] as const;
export const DEFAULT_PAGE_SIZE = PAGE_SIZES[0];
export const FONT_SIZES = ["small", "normal", "large"] as const;
export const DEFAULT_FONT_SIZE = "normal" satisfies (typeof FONT_SIZES)[number];
export const SPACINGS = ["compact", "normal", "roomy"] as const;
export const DEFAULT_SPACING = "normal" satisfies (typeof SPACINGS)[number];

export const FIELD_PATH_SEPARATOR = ".";
export const LIST_INDEX_PATTERN = "[]";
export const LIST_INDEX = /\[\d+\]/g;

export const FILE_NAME_UNSAFE = /[\\/:*?"<>|\p{Cc}]/gu;
export const FILE_NAME_GAPS = /[\s_]+/gu;
export const FILE_NAME_EDGES = /^[._]+|[._]+$/gu;
export const FILE_NAME_SEPARATOR = "_";
export const FILE_NAME_MAX_LENGTH = 100;
