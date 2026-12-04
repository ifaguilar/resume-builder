import { createFormHook, formOptions } from "@tanstack/react-form";

import { EMPTY_RESUME } from "#/features/resume-form/constants";
import { fieldContext, formContext } from "#/features/resume-form/form-context";
import { resumeWarningsValidator } from "#/features/resume-form/resume-warnings-validator";
import type { Resume } from "#/features/resume/resume-schema";

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {},
  formComponents: {},
});

export const resumeFormOptions = formOptions({
  defaultValues: EMPTY_RESUME,
  validators: { onChange: resumeWarningsValidator },
  listeners: {
    onMount: ({ formApi }) => void formApi.validate("change"),
  },
});

export function useResumeForm(initialResume: Resume = EMPTY_RESUME) {
  return useAppForm({
    ...resumeFormOptions,
    defaultValues: initialResume,
  });
}

export type ResumeForm = ReturnType<typeof useResumeForm>;
