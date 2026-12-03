import { useStore } from "@tanstack/react-form";

import { isResumeWarningList } from "#/features/resume-form/resume-warnings-validator";
import {
  sameStepStatuses,
  stepStatuses,
} from "#/features/resume-form/step-status";
import type { StepStatuses } from "#/features/resume-form/step-status";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";

// Compared by value, so typing re-renders the steps only when a count or a
// complete mark changes.
export function useStepStatuses(store: ResumeForm["store"]): StepStatuses {
  return useStore(
    store,
    (state) => {
      const formError: unknown = state.errorMap.onChange;
      return stepStatuses(
        state.values,
        isResumeWarningList(formError) ? formError : [],
      );
    },
    sameStepStatuses,
  );
}
