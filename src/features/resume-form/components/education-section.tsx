import { useStore } from "@tanstack/react-form";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import {
  CollapsibleEntryHeader,
  EntryCard,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import { EDUCATION_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { DateField } from "#/features/resume-form/fields/date-field";
import {
  StoredValue,
  StoredValueCard,
} from "#/features/resume-form/fields/stored-value-card";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { EducationEntry } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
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
        <form.Field name="education" mode="array">
          {(field) => {
            const value: unknown = field.state.value;
            if (!isListOrMissing(value)) {
              return (
                <StoredValueCard
                  value={value}
                  onClear={() => field.handleChange(undefined)}
                />
              );
            }
            const entries = field.state.value ?? [];
            return (
              <EntryList
                count={entries.length}
                messages={ENTRY_MESSAGES.education}
                onAdd={() => field.pushValue({})}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove, collapse }) => (
                  <EntryCard
                    collapse={collapse}
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.education?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={entryTitle(
                              [entry?.studyType, entry?.institution],
                              ENTRY_MESSAGES.education.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.education}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.education?.[index]}
                      >
                        {(entry) => (
                          <CollapsibleEntryHeader
                            title={entryTitle(
                              [entry?.studyType, entry?.institution],
                              ENTRY_MESSAGES.education.untitled(),
                            )}
                            subtitle={entryYears(
                              entry?.startDate,
                              entry?.endDate,
                              m.form_date_present(),
                            )}
                            store={form.store}
                            step="education"
                            index={index}
                            messages={ENTRY_MESSAGES.education}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {isRecordOrMissing(entries[index]) ? (
                      <EducationEntryFields
                        key={index}
                        form={form}
                        fields={`education[${index}]`}
                        suggestions={words.degreeSuggestions}
                        placeholder={m.form_example({
                          text: words.degreeExample,
                        })}
                      />
                    ) : (
                      <StoredValue value={entries[index]} />
                    )}
                  </EntryCard>
                )}
              </EntryList>
            );
          }}
        </form.Field>
      </div>
    );
  },
});
