import type { Resume } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";

export const EMPTY_RESUME: Resume = {};

export const ENTER_KEY = "Enter";
export const ESCAPE_KEY = "Escape";
export const BACKSPACE_KEY = "Backspace";
export const ARROW_LEFT_KEY = "ArrowLeft";
export const ARROW_RIGHT_KEY = "ArrowRight";
export const ARROW_UP_KEY = "ArrowUp";
export const ARROW_DOWN_KEY = "ArrowDown";
export const HOME_KEY = "Home";
export const END_KEY = "End";

export const KEYWORD_COMMIT_KEYS: readonly string[] = [ENTER_KEY, ","];
export const KEYWORD_SEPARATOR = ",";
export const KEYWORD_LIST_SEPARATOR = ", ";

export const ENTRY_TITLE_SEPARATOR = " · ";
export const NO_BREAK_SPACE = " ";

export type WeightedKind =
  | "name"
  | "headline"
  | "email"
  | "phone"
  | "location"
  | "summary"
  | "skill"
  | "position"
  | "company"
  | "startDate"
  | "institution"
  | "degree"
  | "graduation";

export type CompletenessWeights = Readonly<Record<WeightedKind, number>>;

export const PERCENT_SCALE = 100;
export const LOCATION_GROUP_FIELD = "basics.location";

export type BackgroundSet = "both" | "work" | "education" | "neither";

export const COMPLETENESS_WEIGHTS = {
  both: {
    name: 10,
    headline: 5,
    email: 5,
    phone: 5,
    location: 5,
    summary: 15,
    skill: 15,
    position: 10,
    company: 10,
    startDate: 5,
    institution: 5,
    degree: 5,
    graduation: 5,
  },
  work: {
    name: 10,
    headline: 10,
    email: 5,
    phone: 5,
    location: 5,
    summary: 20,
    skill: 20,
    position: 10,
    company: 10,
    startDate: 5,
    institution: 0,
    degree: 0,
    graduation: 0,
  },
  education: {
    name: 10,
    headline: 10,
    email: 5,
    phone: 5,
    location: 5,
    summary: 20,
    skill: 25,
    position: 0,
    company: 0,
    startDate: 0,
    institution: 10,
    degree: 5,
    graduation: 5,
  },
  neither: {
    name: 15,
    headline: 10,
    email: 10,
    phone: 10,
    location: 5,
    summary: 25,
    skill: 25,
    position: 0,
    company: 0,
    startDate: 0,
    institution: 0,
    degree: 0,
    graduation: 0,
  },
} as const satisfies Record<BackgroundSet, CompletenessWeights>;

export const SUMMARY_LENGTH_LIMIT = 400;
export const BULLET_LENGTH_LIMIT = 200;
export const PROJECT_DESCRIPTION_LENGTH_LIMIT = 100;

export const MONTHS_PER_YEAR = 12;
export const MONTH_GRID_COLUMNS = 3;
export const MONTH_DIGITS = 2;
export const MIN_PICKER_YEAR = 1000;
export const MAX_PICKER_YEAR = 2999;
export const MONTH_NAMES_REFERENCE_YEAR = 2000;

export const POPUP_SIDE_OFFSET_PX = 6;
export const KEYBOARD_CLOSE = "keyboard";
export const NUMBERED_LIST_SHORTCUT = /^1\.\s$/;

export const YEARS_PER_PAGE = 12;
export const YEAR_GRID_COLUMNS = 3;
export const YEAR_RANGE_SEPARATOR = " – ";

export type EntryMessages = {
  empty: () => string;
  add: () => string;
  untitled: () => string;
  reorder: () => string;
  remove: () => string;
  removeTitle: () => string;
  moved: (inputs: { position: number; count: number }) => string;
};

export const ENTRY_MESSAGES = {
  profile: {
    empty: m.form_profile_empty,
    add: m.form_profile_add,
    untitled: m.form_profile_untitled,
    reorder: m.form_profile_reorder,
    remove: m.form_profile_remove,
    removeTitle: m.form_profile_remove_title,
    moved: m.form_profile_moved,
  },
  category: {
    empty: m.form_category_empty,
    add: m.form_category_add,
    untitled: m.form_category_untitled,
    reorder: m.form_category_reorder,
    remove: m.form_category_remove,
    removeTitle: m.form_category_remove_title,
    moved: m.form_category_moved,
  },
  language: {
    empty: m.form_language_empty,
    add: m.form_language_add,
    untitled: m.form_language_untitled,
    reorder: m.form_language_reorder,
    remove: m.form_language_remove,
    removeTitle: m.form_language_remove_title,
    moved: m.form_language_moved,
  },
  work: {
    empty: m.form_work_empty,
    add: m.form_work_add,
    untitled: m.form_work_untitled,
    reorder: m.form_work_reorder,
    remove: m.form_work_remove,
    removeTitle: m.form_work_remove_title,
    moved: m.form_work_moved,
  },
  project: {
    empty: m.form_project_empty,
    add: m.form_project_add,
    untitled: m.form_project_untitled,
    reorder: m.form_project_reorder,
    remove: m.form_project_remove,
    removeTitle: m.form_project_remove_title,
    moved: m.form_project_moved,
  },
  education: {
    empty: m.form_education_empty,
    add: m.form_education_add,
    untitled: m.form_education_untitled,
    reorder: m.form_education_reorder,
    remove: m.form_education_remove,
    removeTitle: m.form_education_remove_title,
    moved: m.form_education_moved,
  },
  certificate: {
    empty: m.form_certificate_empty,
    add: m.form_certificate_add,
    untitled: m.form_certificate_untitled,
    reorder: m.form_certificate_reorder,
    remove: m.form_certificate_remove,
    removeTitle: m.form_certificate_remove_title,
    moved: m.form_certificate_moved,
  },
} as const satisfies Record<string, EntryMessages>;
