export const EDITOR_PATH = "/editor";
export const DEMO_PATH = "/demo";
export const GITHUB_URL = "https://github.com/ifaguilar/resume-builder";
export const AUTHOR_URL = "https://isaacaguilar.dev";
export const AUTHOR_NAME = "Isaac Aguilar";
export const JSON_RESUME_URL = "https://jsonresume.org";
export const JSON_RESUME_NAME = "JSON Resume";
export const FOOTER_ROW_QUERY = "(min-width: 40rem)";

export const SAMPLE_NAME = "Elif Marchetti";
export const SAMPLE_HEADLINE = "Product Designer";
export const SPLIT_WORD = "A rchitected";
export const WHOLE_WORD = "Architected";

export const HERO_COMPLETENESS = 90;
export const HERO_GAIN = 10;
export const HEADLINE_GAIN = 5;
export const PREVIEW_ZOOM_START = 100;
export const PREVIEW_ZOOM = 79;
export const ATS_LINE_COUNT = 16;

export const ACCENT_CYCLE = ["#7e22ce", "#be123c", "#0369a1", "#0f766e"];

export const REVEAL_OFFSET_PX = 24;
export const REVEAL_DURATION_S = 0.6;
const REVEAL_EASE_X1 = 0.22;
const REVEAL_EASE_X2 = 0.36;
export const REVEAL_EASE = [REVEAL_EASE_X1, 1, REVEAL_EASE_X2, 1] as const;
export const COUNT_DURATION_S = 1.2;
export const HERO_RISE_PX = 32;
export const HERO_ENTER_S = 0.9;
export const HERO_CARD_OFFSET_PX = 24;
export const HERO_CARD_POP_SCALE = 0.9;
export const HERO_POP_S = 0.5;
export const HERO_CARD_DELAY_S = 0.35;
export const HERO_CARD_STAGGER_S = 0.2;
export const TYPING_STEP_MS = 70;
export const LANGUAGE_CYCLE_MS = 2400;
export const ACCENT_STEP_MS = 900;
export const CROSSFADE_DURATION_S = 0.4;
export const VIEW_AMOUNT = 0.5;

export const SMALL_CV_WIDTH = 640;
const MEDIUM_CV_WIDTH = 960;
const FULL_CV_WIDTH = 1224;
export const CV_IMAGE_WIDTHS = [
  SMALL_CV_WIDTH,
  MEDIUM_CV_WIDTH,
  FULL_CV_WIDTH,
] as const;
export const HERO_CV_NAME = "cv-en";
export const HERO_IMAGE_SIZES = "min(calc(100vw - 48px), 448px)";
export const PREVIEW_IMAGE_SIZES = "224px";
export const STAGE_IMAGE_SIZES =
  "(min-width: 1280px) 448px, (min-width: 1024px) 384px, calc(100vw - 48px)";
