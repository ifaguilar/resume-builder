import type { SectionStepId } from "#/features/resume-form/steps";
import { hasInput, stepOf } from "#/features/resume-form/warning-paths";
import type { ResumeWarning } from "#/features/resume/validate-resume";
import { isRecord } from "#/shared/lib/is-record";

export type StepWarnings = {
  count: number;
  section: ResumeWarning[];
  byEntry: Partial<Record<number, number>>;
};

export type WarningIndex = {
  warnings: ResumeWarning[];
  byStep: Record<SectionStepId, StepWarnings>;
};

export const NO_STEP_WARNINGS: StepWarnings = {
  count: 0,
  section: [],
  byEntry: {},
};

function emptyStepWarnings(): StepWarnings {
  return { count: 0, section: [], byEntry: {} };
}

export function indexWarnings(
  warnings: ResumeWarning[],
  resume: unknown,
): WarningIndex {
  const byStep: Record<SectionStepId, StepWarnings> = {
    personal: emptyStepWarnings(),
    summary: emptyStepWarnings(),
    skills: emptyStepWarnings(),
    languages: emptyStepWarnings(),
    work: emptyStepWarnings(),
    projects: emptyStepWarnings(),
    education: emptyStepWarnings(),
    certificates: emptyStepWarnings(),
  };
  for (const warning of warnings) {
    const step = byStep[stepOf(warning)];
    step.count += 1;
    if (!hasInput(warning, resume)) {
      step.section.push(warning);
    }
    const index = warning.path[1];
    if (typeof index === "number") {
      step.byEntry[index] = (step.byEntry[index] ?? 0) + 1;
    }
  }
  return { warnings, byStep };
}

export function isWarningIndex(value: unknown): value is WarningIndex {
  if (!isRecord(value)) {
    return false;
  }
  const { warnings, byStep } = value;
  return (
    Array.isArray(warnings) && isRecord(byStep) && isRecord(byStep.personal)
  );
}

export function sameWarnings(
  a: readonly ResumeWarning[],
  b: readonly ResumeWarning[],
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (warning, index) =>
        warning.message === b[index]?.message &&
        warning.path.join() === b[index]?.path.join(),
    )
  );
}

export function stepWarnings(
  formError: unknown,
  step: SectionStepId,
): StepWarnings {
  return isWarningIndex(formError) ? formError.byStep[step] : NO_STEP_WARNINGS;
}
