import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import {
  ENTRY_MESSAGES,
  KEYWORD_LIST_SEPARATOR,
} from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { SKILL_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { KeywordsField } from "#/features/resume-form/fields/keywords-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Skill } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";

function keywordList(entry: Skill | undefined): string {
  const keywords: unknown = entry?.keywords;
  if (!Array.isArray(keywords)) {
    return "";
  }
  return keywords
    .filter((keyword): keyword is string => typeof keyword === "string")
    .join(KEYWORD_LIST_SEPARATOR);
}

const EMPTY_SKILL: Skill = {};

const SKILL_FIELDS = {
  name: () => (
    <TextField
      label={m.form_category_label()}
      placeholder={m.form_category_placeholder()}
    />
  ),
  keywords: () => (
    <KeywordsField
      label={m.form_skills_label()}
      placeholder={m.form_skills_placeholder()}
      description={m.form_skills_tip()}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof SKILL_LAYOUT>>;

const SkillFields = withFieldGroup({
  defaultValues: EMPTY_SKILL,
  render: function SkillFields({ group }) {
    return (
      <FieldRows
        rows={SKILL_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => SKILL_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

export const SkillsSection = withForm({
  ...resumeFormOptions,
  render: function SkillsSection({ form }) {
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="skills" />
        <EntrySection
          form={form}
          name="skills"
          messages={ENTRY_MESSAGES.category}
          title={(entry) =>
            entryTitle([entry?.name], ENTRY_MESSAGES.category.untitled())
          }
          subtitle={keywordList}
          renderFields={(index) => (
            <SkillFields key={index} form={form} fields={`skills[${index}]`} />
          )}
        />
      </div>
    );
  },
});
