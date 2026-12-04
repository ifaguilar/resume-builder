import { useStore } from "@tanstack/react-form";

import {
  sameStepStatuses,
  stepStatuses,
} from "#/features/resume-form/step-status";
import type { StepStatuses } from "#/features/resume-form/step-status";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { isWarningIndex } from "#/features/resume-form/warning-index";

export function useStepStatuses(store: ResumeForm["store"]): StepStatuses {
  return useStore(
    store,
    (state) => {
      const formError: unknown = state.errorMap.onChange;
      return stepStatuses(
        state.values,
        isWarningIndex(formError) ? formError : undefined,
      );
    },
    sameStepStatuses,
  );
}
