import { hasContent } from "#/features/resume-form/has-content";
import { resumeSuggestions } from "#/features/resume-form/resume-suggestions";
import { FORM_STEPS } from "#/features/resume-form/steps";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import type { WarningIndex } from "#/features/resume-form/warning-index";
import { stepOf } from "#/features/resume-form/warning-paths";
import type { Resume } from "#/features/resume/resume-schema";
import { isRecord } from "#/shared/lib/is-record";

export type StepStatus = {
  warnings: number;
  suggestions: number;
  complete: boolean;
};
export type StepStatuses = Record<StepId, StepStatus>;

function stepData(resume: Resume, step: SectionStepId): unknown {
  const basics: unknown = resume.basics;
  if (step === "summary") {
    return isRecord(basics) ? basics.summary : undefined;
  }
  if (step === "personal") {
    if (!isRecord(basics)) {
      return basics;
    }
    const { summary: _summary, ...personal } = basics;
    return personal;
  }
  return resume[step];
}

export function stepStatuses(
  resume: Resume,
  index: WarningIndex | undefined,
): StepStatuses {
  const suggested = resumeSuggestions(resume).map((suggestion) =>
    stepOf(suggestion),
  );
  const status = (step: SectionStepId): StepStatus => {
    const warnings = index?.byStep[step].count ?? 0;
    const suggestions = suggested.filter((found) => found === step).length;
    return {
      warnings,
      suggestions,
      complete:
        warnings === 0 &&
        suggestions === 0 &&
        hasContent(stepData(resume, step)),
    };
  };
  return {
    personal: status("personal"),
    summary: status("summary"),
    skills: status("skills"),
    languages: status("languages"),
    work: status("work"),
    projects: status("projects"),
    education: status("education"),
    certificates: status("certificates"),
    add: { warnings: 0, suggestions: 0, complete: false },
  };
}

export function sameStepStatuses(a: StepStatuses, b: StepStatuses): boolean {
  return FORM_STEPS.every(
    (step) =>
      a[step].warnings === b[step].warnings &&
      a[step].suggestions === b[step].suggestions &&
      a[step].complete === b[step].complete,
  );
}
