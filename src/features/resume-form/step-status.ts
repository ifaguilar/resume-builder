import { hasContent } from "#/features/resume-form/has-content";
import { ADD_SECTION_STEP, FORM_STEPS } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { stepOf } from "#/features/resume-form/warning-paths";
import type { Resume } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/validate-resume";
import { isRecord } from "#/shared/lib/is-record";

type SectionStepId = Exclude<StepId, typeof ADD_SECTION_STEP>;

export type StepStatus = { warnings: number; complete: boolean };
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

// Complete means filled in with nothing to fix; suggestions join later.
export function stepStatuses(
  resume: Resume,
  warnings: readonly ResumeWarning[],
): StepStatuses {
  const counts = new Map<StepId, number>();
  for (const warning of warnings) {
    const step = stepOf(warning);
    if (step !== undefined) {
      counts.set(step, (counts.get(step) ?? 0) + 1);
    }
  }
  const status = (step: SectionStepId): StepStatus => {
    const count = counts.get(step) ?? 0;
    return {
      warnings: count,
      complete: count === 0 && hasContent(stepData(resume, step)),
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
    // A page for adding sections, with nothing to fill in.
    add: { warnings: 0, complete: false },
  };
}

export function sameStepStatuses(a: StepStatuses, b: StepStatuses): boolean {
  return FORM_STEPS.every(
    (step) =>
      a[step].warnings === b[step].warnings &&
      a[step].complete === b[step].complete,
  );
}

export function entryWarningCount(
  warnings: readonly ResumeWarning[],
  step: StepId,
  index: number,
): number {
  return warnings.filter(
    (warning) => stepOf(warning) === step && warning.path[1] === index,
  ).length;
}
