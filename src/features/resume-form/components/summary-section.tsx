import { useStore } from "@tanstack/react-form";

import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { SUMMARY_LENGTH_LIMIT } from "#/features/resume-form/constants";
import { SUMMARY_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { RichTextField } from "#/features/resume-form/fields/rich-text/rich-text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Basics } from "#/features/resume/resume-schema";
import { isRecordOrMissing } from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

const SUMMARY_FIELDS = {
  summary: () => (
    <RichTextField
      label={m.form_summary_label()}
      placeholder={m.form_summary_placeholder()}
      description={m.form_summary_tip()}
      lengthLimit={SUMMARY_LENGTH_LIMIT}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof SUMMARY_LAYOUT>>;

const EMPTY_BASICS: Basics = {};

const SummaryFields = withFieldGroup({
  defaultValues: EMPTY_BASICS,
  render: function SummaryFields({ group }) {
    return (
      <FieldRows
        rows={SUMMARY_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => SUMMARY_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

export const SummarySection = withForm({
  ...resumeFormOptions,
  render: function SummarySection({ form }) {
    const basics: unknown = useStore(form.store, (state) =>
      isRecordOrMissing(state.values.basics)
        ? EMPTY_BASICS
        : state.values.basics,
    );
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="summary" />
        {isRecordOrMissing(basics) ? (
          <SummaryFields form={form} fields="basics" />
        ) : null}
      </div>
    );
  },
});
