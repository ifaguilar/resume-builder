import { completeness } from "#/features/resume-form/completeness";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import type { WarningIndex } from "#/features/resume-form/warning-index";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";

export type StepStatus = {
  warnings: number;
  missing: number;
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
    missing: items.filter((item) => item.step === step && !item.done).length,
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
    finish: { warnings: 0, missing: 0 },
  };
}
