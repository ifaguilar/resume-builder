import {
  EntryCard,
  CollapsibleEntryHeader,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import {
  ENTRY_MESSAGES,
  KEYWORD_LIST_SEPARATOR,
} from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { SKILL_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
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
import type { Skill } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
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
        <form.Field name="skills" mode="array">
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
                messages={ENTRY_MESSAGES.category}
                onAdd={() => field.pushValue({})}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove, collapse }) => (
                  <EntryCard
                    collapse={collapse}
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.skills?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={entryTitle(
                              [entry?.name],
                              ENTRY_MESSAGES.category.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.category}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.skills?.[index]}
                      >
                        {(entry) => (
                          <CollapsibleEntryHeader
                            subtitle={keywordList(entry)}
                            store={form.store}
                            step="skills"
                            index={index}
                            title={entryTitle(
                              [entry?.name],
                              ENTRY_MESSAGES.category.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.category}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {isRecordOrMissing(entries[index]) ? (
                      <SkillFields
                        key={index}
                        form={form}
                        fields={`skills[${index}]`}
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
