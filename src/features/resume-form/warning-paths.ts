import {
  BASICS_FIELD_DEPTH,
  EDITED_BASICS_KEYS,
  EDITED_ENTRY_KEYS,
  EDITED_LOCATION_KEYS,
  EDITED_PROFILE_KEYS,
  NESTED_FIELD_DEPTH,
  PROFILE_FIELD_DEPTH,
} from "#/features/resume-form/constants";
import type { EntrySectionId } from "#/features/resume-form/constants";
import { ADD_SECTION_STEP, isStep } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import type { Basics, Resume } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/validate-resume";

const BASICS_SECTION = "basics" satisfies keyof Resume;
const SUMMARY_KEY = "summary" satisfies keyof Basics;
const LOCATION_KEY = "location" satisfies keyof Basics;
const PROFILES_KEY = "profiles" satisfies keyof Basics;

function isOneOf(keys: readonly string[], key: unknown): boolean {
  return typeof key === "string" && keys.includes(key);
}

function isEntrySection(section: unknown): section is EntrySectionId {
  return (
    typeof section === "string" && Object.hasOwn(EDITED_ENTRY_KEYS, section)
  );
}

// The summary is part of basics in JSON Resume but has a step of its own.
export function stepOf(warning: ResumeWarning): StepId | undefined {
  const [section, key] = warning.path;
  if (section === BASICS_SECTION) {
    return key === SUMMARY_KEY ? "summary" : "personal";
  }
  // "add" names a page, not data: an unknown top-level "add" key stays
  // unassigned like any other.
  return isStep(section) && section !== ADD_SECTION_STEP ? section : undefined;
}

export function hasInput(warning: ResumeWarning): boolean {
  const { path } = warning;
  const [section, second, third, fourth] = path;

  if (section === BASICS_SECTION) {
    if (second === LOCATION_KEY) {
      return (
        path.length === NESTED_FIELD_DEPTH &&
        isOneOf(EDITED_LOCATION_KEYS, third)
      );
    }
    if (second === PROFILES_KEY) {
      return (
        path.length === PROFILE_FIELD_DEPTH &&
        typeof third === "number" &&
        isOneOf(EDITED_PROFILE_KEYS, fourth)
      );
    }
    return (
      path.length === BASICS_FIELD_DEPTH && isOneOf(EDITED_BASICS_KEYS, second)
    );
  }

  if (isEntrySection(section)) {
    return (
      path.length === NESTED_FIELD_DEPTH &&
      typeof second === "number" &&
      isOneOf(EDITED_ENTRY_KEYS[section], third)
    );
  }

  return false;
}
