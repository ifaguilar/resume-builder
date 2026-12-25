import { useSelector } from "@tanstack/react-form";

import type { SectionStepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { stepWarnings } from "#/features/resume-form/warning-index";

export function useEntryWarningCount(
  store: ResumeForm["store"],
  step: SectionStepId,
  index: number,
): number {
  return useSelector(
    store,
    (state) => stepWarnings(state.errorMap.onChange, step).byEntry[index] ?? 0,
  );
}
