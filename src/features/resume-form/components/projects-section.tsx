import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import {
  ENTRY_MESSAGES,
  PROJECT_DESCRIPTION_LENGTH_LIMIT,
} from "#/features/resume-form/constants";
import { ENTRY_TITLES } from "#/features/resume-form/entry-titles";
import { entryYears } from "#/features/resume-form/entry-years";
import { PROJECT_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { HighlightsField } from "#/features/resume-form/fields/highlights-field";
import { KeywordsField } from "#/features/resume-form/fields/keywords-field";
import { RichTextField } from "#/features/resume-form/fields/rich-text/rich-text-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Project } from "#/features/resume/resume-schema";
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
    <RichTextField
      label={m.form_project_description_label()}
      placeholder={m.form_project_description_placeholder()}
      description={m.form_project_description_tip()}
      lengthLimit={PROJECT_DESCRIPTION_LENGTH_LIMIT}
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
        <EntrySection
          form={form}
          name="projects"
          messages={ENTRY_MESSAGES.project}
          title={ENTRY_TITLES.projects}
          subtitle={(entry) =>
            entryYears(entry?.startDate, entry?.endDate, m.form_date_present())
          }
          renderFields={(index) => (
            <ProjectFields
              key={index}
              form={form}
              fields={`projects[${index}]`}
            />
          )}
        />
      </div>
    );
  },
});
