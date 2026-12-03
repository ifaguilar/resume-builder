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
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import {
  StoredValue,
  StoredValueCard,
} from "#/features/resume-form/fields/stored-value-card";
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

// A career break has no employer: a reason, its dates and optional bullets.
const WorkEntryFields = withFieldGroup({
  defaultValues: EMPTY_WORK_ENTRY,
  props: WORK_FIELDS_PROPS,
  render: function WorkEntryFields({ group, careerBreak, words }) {
    return (
      <>
        {careerBreak ? (
          <group.AppField name="summary">
            {(field) => (
              <field.TextField
                label={m.form_career_break_reason_label()}
                placeholder={m.form_career_break_reason_placeholder()}
              />
            )}
          </group.AppField>
        ) : (
          <>
            <group.AppField name="position">
              {(field) => (
                <field.TextField
                  label={m.form_position_label()}
                  placeholder={m.form_position_placeholder()}
                />
              )}
            </group.AppField>
            <group.AppField name="name">
              {(field) => (
                <field.TextField
                  label={m.form_company_label()}
                  placeholder={m.form_company_placeholder()}
                />
              )}
            </group.AppField>
            <div className="grid grid-cols-1 gap-x-4 gap-y-6 @lg/form:grid-cols-2">
              {/* The employment type is printed on the CV, so it's suggested
                  in the CV's language. */}
              <group.AppField name="type">
                {(field) => (
                  <field.AutocompleteField
                    label={m.form_employment_type_label()}
                    placeholder={m.form_example({
                      text: words.employmentTypes.contract,
                    })}
                    description={m.form_employment_type_tip()}
                    suggestions={Object.values(words.employmentTypes)}
                    toInput={(stored) => employmentTypeInput(stored, words)}
                    toStored={(text) => employmentTypeValue(text, words)}
                  />
                )}
              </group.AppField>
              <group.AppField name="location">
                {(field) => (
                  <field.LocationField
                    label={m.form_work_location_label()}
                    placeholder={m.form_work_location_placeholder()}
                  />
                )}
              </group.AppField>
            </div>
          </>
        )}
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 @lg/form:grid-cols-2">
          <group.AppField name="startDate">
            {(field) => (
              <field.DateField label={m.form_start_date_label()} kind="start" />
            )}
          </group.AppField>
          <group.AppField name="endDate">
            {(field) => (
              <field.DateField label={m.form_end_date_label()} kind="end" />
            )}
          </group.AppField>
        </div>
        <group.AppField name="highlights">
          {(field) => (
            <field.HighlightsField
              label={m.form_achievements_label()}
              addLabel={m.form_add_bullet()}
              placeholder={m.form_work_achievements_placeholder()}
              description={
                careerBreak
                  ? m.form_career_break_highlights_tip()
                  : m.form_work_achievements_tip()
              }
            />
          )}
        </group.AppField>
      </>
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
                    {/* useFieldGroup keeps its first path, so remount when the entry moves. */}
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
