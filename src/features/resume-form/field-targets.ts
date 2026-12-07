import type { EntryKey } from "#/features/resume-form/entry-titles";
import { isEntrySection } from "#/features/resume-form/field-layouts";
import { toFieldName } from "#/features/resume-form/to-field-name";
import { isRecord } from "#/shared/lib/is-record";

export type EntryRef = { key: EntryKey; index: number };

const PROFILES_KEY = "basics.profiles" satisfies EntryKey;
const [BASICS, PROFILES] = PROFILES_KEY.split(".");
const ENTRY_INDEX_POSITION = 1;
const PROFILE_INDEX_POSITION = 2;

export function entryRef(
  path: readonly (string | number)[],
): EntryRef | undefined {
  const [section, second] = path;
  const index = path[ENTRY_INDEX_POSITION];
  if (isEntrySection(section) && typeof index === "number") {
    return { key: section, index };
  }
  const profileIndex = path[PROFILE_INDEX_POSITION];
  if (
    section === BASICS &&
    second === PROFILES &&
    typeof profileIndex === "number"
  ) {
    return { key: PROFILES_KEY, index: profileIndex };
  }
  return undefined;
}

export function entryAt(resume: unknown, ref: EntryRef): unknown {
  if (!isRecord(resume)) {
    return undefined;
  }
  const list =
    ref.key === PROFILES_KEY
      ? isRecord(resume.basics)
        ? resume.basics.profiles
        : undefined
      : resume[ref.key];
  return Array.isArray(list) ? list[ref.index] : undefined;
}

export function fieldTargets(path: readonly (string | number)[]): string[] {
  const names: string[] = [];
  for (let end = path.length; end > 0; end -= 1) {
    names.push(toFieldName(path.slice(0, end)));
  }
  return names;
}
