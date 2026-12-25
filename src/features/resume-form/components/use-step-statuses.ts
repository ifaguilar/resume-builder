import { evaluate, useSelector } from "@tanstack/react-form";

import { stepStatuses } from "#/features/resume-form/step-status";
import type { StepStatuses } from "#/features/resume-form/step-status";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";

export function useStepStatuses(
  store: ResumeForm["store"],
  addedSections: Settings["addedSections"],
): StepStatuses {
  return useSelector(
    store,
    (state) =>
      stepStatuses(state.values, state.errorMap.onChange, addedSections),
    { compare: evaluate },
  );
}
