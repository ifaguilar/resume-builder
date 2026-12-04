import { useStore } from "@tanstack/react-form";

import type { CvWords } from "#/features/languages/constants";
import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import {
  employmentTypeInput,
  employmentTypeValue,
} from "#/features/languages/employment-type";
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
import {
  CAREER_BREAK_LAYOUT,
  WORK_LAYOUT,
} from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { DateField } from "#/features/resume-form/fields/date-field";
import { HighlightsField } from "#/features/resume-form/fields/highlights-field";
import { LocationField } from "#/features/resume-form/fields/location-field";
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
import { isCareerBreak } from "#/features/resume/career-break";
import { CAREER_BREAK_TYPE } from "#/features/resume/constants";
import type { WorkEntry } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

const EMPTY_WORK_ENTRY: WorkEntry = {};

function workEntryTitle(entry: WorkEntry | undefined): string {
  return isCareerBreak(entry)
    ? m.form_career_break_title()
    : entryTitle(
        [entry?.position, entry?.name],
        ENTRY_MESSAGES.work.untitled(),
      );
}

const WORK_FIELDS_PROPS: { careerBreak: boolean; words: CvWords } = {
  careerBreak: false,
  words: cvWords(cvLanguage({})),
};

type WorkProps = { careerBreak: boolean; words: CvWords };

const WORK_FIELDS = {
  summary: () => (
    <TextField
      label={m.form_career_break_reason_label()}
      placeholder={m.form_career_break_reason_placeholder()}
    />
  ),
  position: () => (
    <TextField
      label={m.form_position_label()}
      placeholder={m.form_position_placeholder()}
    />
  ),
  name: () => (
    <TextField
      label={m.form_company_label()}
      placeholder={m.form_company_placeholder()}
    />
  ),
  type: ({ words }) => (
    <AutocompleteField
      label={m.form_employment_type_label()}
      placeholder={m.form_example({ text: words.employmentTypes.contract })}
      description={m.form_employment_type_tip()}
      suggestions={Object.values(words.employmentTypes)}
      toInput={(stored) => employmentTypeInput(stored, words)}
      toStored={(text) => employmentTypeValue(text, words)}
    />
  ),
  location: () => (
    <LocationField
      label={m.form_work_location_label()}
      placeholder={m.form_work_location_placeholder()}
    />
  ),
  startDate: () => <DateField label={m.form_start_date_label()} kind="start" />,
  endDate: () => <DateField label={m.form_end_date_label()} kind="end" />,
  highlights: ({ careerBreak }) => (
    <HighlightsField
      label={m.form_achievements_label()}
      addLabel={m.form_add_bullet()}
      placeholder={m.form_work_achievements_placeholder()}
      description={
        careerBreak
          ? m.form_career_break_highlights_tip()
          : m.form_work_achievements_tip()
      }
    />
  ),
} satisfies FieldRenderers<
  LayoutName<typeof WORK_LAYOUT> | LayoutName<typeof CAREER_BREAK_LAYOUT>,
  WorkProps
>;

const WorkEntryFields = withFieldGroup({
  defaultValues: EMPTY_WORK_ENTRY,
  props: WORK_FIELDS_PROPS,
  render: function WorkEntryFields({ group, careerBreak, words }) {
    return (
      <FieldRows
        rows={careerBreak ? CAREER_BREAK_LAYOUT : WORK_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => WORK_FIELDS[name]({ careerBreak, words })}
          </group.AppField>
        )}
      />
    );
  },
});

export const WorkSection = withForm({
  ...resumeFormOptions,
  render: function WorkSection({ form }) {
    const meta = useStore(form.store, (state) => state.values.meta);
    const words = cvWords(cvLanguage({ meta }));
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="work" />
        <form.Field name="work" mode="array">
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
                messages={ENTRY_MESSAGES.work}
                onAdd={() => field.pushValue({})}
                otherAdd={{
                  label: m.form_work_add_break(),
                  onAdd: () => field.pushValue({ type: CAREER_BREAK_TYPE }),
                }}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove, collapse }) => (
                  <EntryCard
                    collapse={collapse}
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.work?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={workEntryTitle(entry)}
                            messages={ENTRY_MESSAGES.work}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.work?.[index]}
                      >
                        {(entry) => (
                          <CollapsibleEntryHeader
                            title={workEntryTitle(entry)}
                            subtitle={entryYears(
                              entry?.startDate,
                              entry?.endDate,
                              m.form_date_present(),
                            )}
                            store={form.store}
                            step="work"
                            index={index}
                            messages={ENTRY_MESSAGES.work}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {isRecordOrMissing(entries[index]) ? (
                      <WorkEntryFields
                        key={index}
                        form={form}
                        fields={`work[${index}]`}
                        careerBreak={isCareerBreak(entries[index])}
                        words={words}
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
