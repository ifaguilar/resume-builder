import { resumeSuggestions } from "#/features/resume-form/resume-suggestions";
import { FORM_STEPS } from "#/features/resume-form/steps";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import type { WarningIndex } from "#/features/resume-form/warning-index";
import { stepOf } from "#/features/resume-form/warning-paths";
import type { Resume } from "#/features/resume/resume-schema";

export type StepStatus = {
  warnings: number;
  suggestions: number;
};
export type StepStatuses = Record<StepId, StepStatus>;

export function stepStatuses(
  resume: Resume,
  index: WarningIndex | undefined,
): StepStatuses {
  const suggested = resumeSuggestions(resume).map((suggestion) =>
    stepOf(suggestion),
  );
  const status = (step: SectionStepId): StepStatus => ({
    warnings: index?.byStep[step].count ?? 0,
    suggestions: suggested.filter((found) => found === step).length,
  });
  return {
    personal: status("personal"),
    summary: status("summary"),
    skills: status("skills"),
    languages: status("languages"),
    work: status("work"),
    projects: status("projects"),
    education: status("education"),
    certificates: status("certificates"),
    add: { warnings: 0, suggestions: 0 },
    finish: { warnings: 0, suggestions: 0 },
  };
}

export function sameStepStatuses(a: StepStatuses, b: StepStatuses): boolean {
  return FORM_STEPS.every(
    (step) =>
      a[step].warnings === b[step].warnings &&
      a[step].suggestions === b[step].suggestions,
  );
}
