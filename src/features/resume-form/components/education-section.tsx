import { useStore } from "@tanstack/react-form";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import { EDUCATION_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { DateField } from "#/features/resume-form/fields/date-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { EducationEntry } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";

const EMPTY_EDUCATION_ENTRY: EducationEntry = {};

type SuggestionProps = { suggestions: readonly string[]; placeholder: string };
const NO_SUGGESTIONS: SuggestionProps = { suggestions: [], placeholder: "" };

const EDUCATION_FIELDS = {
  institution: () => (
    <TextField
      label={m.form_institution_label()}
      placeholder={m.form_institution_placeholder()}
    />
  ),
  studyType: ({ suggestions, placeholder }) => (
    <AutocompleteField
      label={m.form_degree_label()}
      placeholder={placeholder}
      suggestions={suggestions}
    />
  ),
  area: () => (
    <TextField
      label={m.form_study_area_label()}
      placeholder={m.form_study_area_placeholder()}
    />
  ),
  endDate: () => (
    <DateField
      label={m.form_graduation_date_label()}
      kind="single"
      allowFuture
    />
  ),
} satisfies FieldRenderers<
  LayoutName<typeof EDUCATION_LAYOUT>,
  SuggestionProps
>;

const EducationEntryFields = withFieldGroup({
  defaultValues: EMPTY_EDUCATION_ENTRY,
  props: NO_SUGGESTIONS,
  render: function EducationEntryFields({ group, suggestions, placeholder }) {
    return (
      <FieldRows
        rows={EDUCATION_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => EDUCATION_FIELDS[name]({ suggestions, placeholder })}
          </group.AppField>
        )}
      />
    );
  },
});

export const EducationSection = withForm({
  ...resumeFormOptions,
  render: function EducationSection({ form }) {
    const meta = useStore(form.store, (state) => state.values.meta);
    const words = cvWords(cvLanguage({ meta }));
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="education" />
        <EntrySection
          form={form}
          name="education"
          messages={ENTRY_MESSAGES.education}
          title={(entry) =>
            entryTitle(
              [entry?.studyType, entry?.institution],
              ENTRY_MESSAGES.education.untitled(),
            )
          }
          subtitle={(entry) =>
            entryYears(entry?.startDate, entry?.endDate, m.form_date_present())
          }
          renderFields={(index) => (
            <EducationEntryFields
              key={index}
              form={form}
              fields={`education[${index}]`}
              suggestions={words.degreeSuggestions}
              placeholder={m.form_example({ text: words.degreeExample })}
            />
          )}
        />
      </div>
    );
  },
});
