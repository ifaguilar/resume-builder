import { useStore } from "@tanstack/react-form";

import { isResumeWarningList } from "#/features/resume-form/resume-warnings-validator";
import { entryWarningCount } from "#/features/resume-form/step-status";
import type { StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";

export function useEntryWarningCount(
  store: ResumeForm["store"],
  step: StepId,
  index: number,
): number {
  return useStore(store, (state) => {
    const formError: unknown = state.errorMap.onChange;
    return isResumeWarningList(formError)
      ? entryWarningCount(formError, step, index)
      : 0;
  });
}
