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
import { PROJECT_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { HighlightsField } from "#/features/resume-form/fields/highlights-field";
import { KeywordsField } from "#/features/resume-form/fields/keywords-field";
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
import type { Project } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

const EMPTY_PROJECT: Project = {};

const PROJECT_FIELDS = {
  name: () => (
    <TextField
      label={m.form_project_name_label()}
      placeholder={m.form_project_name_placeholder()}
    />
  ),
  description: () => (
    <TextField
      multiline
      label={m.form_project_description_label()}
      placeholder={m.form_project_description_placeholder()}
      description={m.form_project_description_tip()}
    />
  ),
  url: () => (
    <TextField
      label={m.form_project_url_label()}
      type="url"
      placeholder={m.form_project_url_placeholder()}
    />
  ),
  highlights: () => (
    <HighlightsField
      label={m.form_achievements_label()}
      addLabel={m.form_add_bullet()}
      placeholder={m.form_project_achievements_placeholder()}
      description={m.form_project_achievements_tip()}
    />
  ),
  keywords: () => (
    <KeywordsField
      label={m.form_technologies_label()}
      placeholder={m.form_technologies_placeholder()}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof PROJECT_LAYOUT>>;

const ProjectFields = withFieldGroup({
  defaultValues: EMPTY_PROJECT,
  render: function ProjectFields({ group }) {
    return (
      <FieldRows
        rows={PROJECT_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => PROJECT_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

export const ProjectsSection = withForm({
  ...resumeFormOptions,
  render: function ProjectsSection({ form }) {
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="projects" />
        <form.Field name="projects" mode="array">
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
                messages={ENTRY_MESSAGES.project}
                onAdd={() => field.pushValue({})}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove, collapse }) => (
                  <EntryCard
                    collapse={collapse}
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.projects?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={entryTitle(
                              [entry?.name],
                              ENTRY_MESSAGES.project.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.project}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.projects?.[index]}
                      >
                        {(entry) => (
                          <CollapsibleEntryHeader
                            title={entryTitle(
                              [entry?.name],
                              ENTRY_MESSAGES.project.untitled(),
                            )}
                            subtitle={entryYears(
                              entry?.startDate,
                              entry?.endDate,
                              m.form_date_present(),
                            )}
                            store={form.store}
                            step="projects"
                            index={index}
                            messages={ENTRY_MESSAGES.project}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {isRecordOrMissing(entries[index]) ? (
                      <ProjectFields
                        key={index}
                        form={form}
                        fields={`projects[${index}]`}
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
