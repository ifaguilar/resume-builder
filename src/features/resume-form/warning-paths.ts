import {
  BASICS_FIELD_DEPTH,
  EDITED_BASICS_KEYS,
  EDITED_CAREER_BREAK_KEYS,
  EDITED_ENTRY_KEYS,
  EDITED_LOCATION_KEYS,
  EDITED_PROFILE_KEYS,
  NESTED_FIELD_DEPTH,
  PROFILE_FIELD_DEPTH,
} from "#/features/resume-form/constants";
import type { EntrySectionId } from "#/features/resume-form/constants";
import type { SectionStepId } from "#/features/resume-form/steps";
import { isCareerBreak } from "#/features/resume/career-break";
import type { Basics, Resume } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/validate-resume";

const BASICS_SECTION = "basics" satisfies keyof Resume;
const WORK_SECTION = "work" satisfies EntrySectionId;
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

function editedEntryKeys(
  resume: Resume,
  section: EntrySectionId,
  index: number,
): readonly string[] {
  const entries: unknown = resume[section];
  const entry: unknown = Array.isArray(entries) ? entries[index] : undefined;
  return section === WORK_SECTION && isCareerBreak(entry)
    ? EDITED_CAREER_BREAK_KEYS
    : EDITED_ENTRY_KEYS[section];
}

export function stepOf(warning: ResumeWarning): SectionStepId {
  const [section, key] = warning.path;
  if (section === BASICS_SECTION) {
    return key === SUMMARY_KEY ? "summary" : "personal";
  }
  return isEntrySection(section) ? section : "personal";
}

export function hasInput(warning: ResumeWarning, resume: Resume): boolean {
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
      isOneOf(editedEntryKeys(resume, section, second), third)
    );
  }

  return false;
}
