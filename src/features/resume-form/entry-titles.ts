import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import type { EntrySectionId } from "#/features/resume-form/field-layouts";
import { isCareerBreak } from "#/features/resume/career-break";
import { m } from "#/paraglide/messages.js";
import { isRecord } from "#/shared/lib/is-record";

export type EntryKey = EntrySectionId | "basics.profiles";

function parts(entry: unknown, keys: readonly string[]): unknown[] {
  return keys.map((key) => (isRecord(entry) ? entry[key] : undefined));
}

export const ENTRY_TITLES = {
  work: (entry: unknown) =>
    isCareerBreak(entry)
      ? m.form_career_break_title()
      : entryTitle(
          parts(entry, ["position", "name"]),
          ENTRY_MESSAGES.work.untitled(),
        ),
  education: (entry: unknown) =>
    entryTitle(
      parts(entry, ["studyType", "institution"]),
      ENTRY_MESSAGES.education.untitled(),
    ),
  skills: (entry: unknown) =>
    entryTitle(parts(entry, ["name"]), ENTRY_MESSAGES.skills.untitled()),
  projects: (entry: unknown) =>
    entryTitle(parts(entry, ["name"]), ENTRY_MESSAGES.projects.untitled()),
  languages: (entry: unknown) =>
    entryTitle(parts(entry, ["language"]), ENTRY_MESSAGES.languages.untitled()),
  certificates: (entry: unknown) =>
    entryTitle(
      parts(entry, ["name", "issuer"]),
      ENTRY_MESSAGES.certificates.untitled(),
    ),
  "basics.profiles": (entry: unknown) =>
    entryTitle(
      parts(entry, ["network"]),
      ENTRY_MESSAGES["basics.profiles"].untitled(),
    ),
} as const satisfies Record<EntryKey, (entry: unknown) => string>;
