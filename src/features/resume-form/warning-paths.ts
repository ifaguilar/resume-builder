import {
  EDITED_CAREER_BREAK_FIELDS,
  EDITED_FIELDS,
  isEntrySection,
} from "#/features/resume-form/field-layouts";
import type { EntrySectionId } from "#/features/resume-form/field-layouts";
import type { SectionStepId } from "#/features/resume-form/steps";
import { isCareerBreak } from "#/features/resume/career-break";
import { fieldPattern } from "#/features/resume/field-pattern";
import type { Basics, Resume } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/validate-resume";
import { isRecord } from "#/shared/lib/is-record";

const BASICS_SECTION = "basics" satisfies keyof Resume;
const WORK_SECTION = "work" satisfies EntrySectionId;
const SUMMARY_KEY = "summary" satisfies keyof Basics;

function isCareerBreakAt(resume: unknown, index: unknown): boolean {
  const entries = isRecord(resume) ? resume.work : undefined;
  return (
    typeof index === "number" &&
    Array.isArray(entries) &&
    isCareerBreak(entries[index])
  );
}

export function stepOf(warning: Pick<ResumeWarning, "path">): SectionStepId {
  const [section, key] = warning.path;
  if (section === BASICS_SECTION) {
    return key === SUMMARY_KEY ? "summary" : "personal";
  }
  return isEntrySection(section) ? section : "personal";
}

export function hasInput(warning: ResumeWarning, resume: unknown): boolean {
  const [section, index] = warning.path;
  const edited =
    section === WORK_SECTION && isCareerBreakAt(resume, index)
      ? EDITED_CAREER_BREAK_FIELDS
      : EDITED_FIELDS;
  return edited.has(fieldPattern(warning.path));
}
