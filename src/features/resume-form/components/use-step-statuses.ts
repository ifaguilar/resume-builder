import { useSelector } from "@tanstack/react-form";

import {
  sameStepStatuses,
  stepStatuses,
} from "#/features/resume-form/step-status";
import type { StepStatuses } from "#/features/resume-form/step-status";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { isWarningIndex } from "#/features/resume-form/warning-index";
import type { Settings } from "#/features/resume/settings-schema";

export function useStepStatuses(
  store: ResumeForm["store"],
  addedSections: Settings["addedSections"],
): StepStatuses {
  return useSelector(
    store,
    (state) => {
      const formError: unknown = state.errorMap.onChange;
      return stepStatuses(
        state.values,
        isWarningIndex(formError) ? formError : undefined,
        addedSections,
      );
    },
    { compare: sameStepStatuses },
  );
}
