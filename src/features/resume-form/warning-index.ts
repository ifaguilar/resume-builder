import type { SectionStepId } from "#/features/resume-form/steps";
import { hasInput, stepOf } from "#/features/resume-form/warning-paths";
import type { ResumeWarning } from "#/features/resume/resume-warning";

export type StepWarnings = {
  count: number;
  section: ResumeWarning[];
  byEntry: Partial<Record<number, number>>;
};

export type WarningIndex = {
  warnings: ResumeWarning[];
  byStep: Record<SectionStepId, StepWarnings>;
};

const NO_STEP_WARNINGS: StepWarnings = {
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

export function stepWarnings(
  index: WarningIndex | undefined,
  step: SectionStepId,
): StepWarnings {
  return index?.byStep[step] ?? NO_STEP_WARNINGS;
}
