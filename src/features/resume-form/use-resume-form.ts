import { createFormHook, formOptions } from "@tanstack/react-form";

import { EMPTY_RESUME } from "#/features/resume-form/constants";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { CefrLevelField } from "#/features/resume-form/fields/cefr-level-field";
import { CountryField } from "#/features/resume-form/fields/country-field";
import { DateField } from "#/features/resume-form/fields/date-field";
import { HighlightsField } from "#/features/resume-form/fields/highlights-field";
import { KeywordsField } from "#/features/resume-form/fields/keywords-field";
import { LocationField } from "#/features/resume-form/fields/location-field";
import { RichTextField } from "#/features/resume-form/fields/rich-text-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import { fieldContext, formContext } from "#/features/resume-form/form-context";
import { resumeWarningsValidator } from "#/features/resume-form/resume-warnings-validator";
import type { Resume } from "#/features/resume/resume-schema";

const fieldComponents = {
  AutocompleteField,
  CefrLevelField,
  CountryField,
  DateField,
  HighlightsField,
  KeywordsField,
  LocationField,
  RichTextField,
  TextField,
};

export type FieldComponents = typeof fieldComponents;

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents,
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
