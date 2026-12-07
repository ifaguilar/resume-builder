import { completeness, stepGain } from "#/features/resume-form/completeness";
import { FORM_STEPS } from "#/features/resume-form/steps";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import type { WarningIndex } from "#/features/resume-form/warning-index";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";

export type StepStatus = {
  warnings: number;
  gain: number;
};
export type StepStatuses = Record<StepId, StepStatus>;

export function stepStatuses(
  resume: Resume,
  index: WarningIndex | undefined,
  addedSections: Settings["addedSections"],
): StepStatuses {
  const { items } = completeness(resume, addedSections);
  const status = (step: SectionStepId): StepStatus => ({
    warnings: index?.byStep[step].count ?? 0,
    gain: stepGain(items, step),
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
    add: { warnings: 0, gain: 0 },
    finish: { warnings: 0, gain: 0 },
  };
}

export function sameStepStatuses(a: StepStatuses, b: StepStatuses): boolean {
  return FORM_STEPS.every(
    (step) =>
      a[step].warnings === b[step].warnings && a[step].gain === b[step].gain,
  );
}
