import { useStore } from "@tanstack/react-form";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import {
  EntryCard,
  EntryHeader,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { LANGUAGE_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { CefrLevelField } from "#/features/resume-form/fields/cefr-level-field";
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
import type { Language } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

const EMPTY_LANGUAGE: Language = {};

type SuggestionProps = { suggestions: readonly string[]; placeholder: string };
const NO_SUGGESTIONS: SuggestionProps = { suggestions: [], placeholder: "" };

const LANGUAGE_FIELDS = {
  language: () => (
    <TextField
      label={m.form_language_label()}
      placeholder={m.form_language_placeholder()}
    />
  ),
  fluency: ({ suggestions, placeholder }) => (
    <AutocompleteField
      label={m.form_fluency_label()}
      placeholder={placeholder}
      suggestions={suggestions}
    />
  ),
  scale: () => <CefrLevelField label={m.form_cefr_level_label()} />,
} satisfies FieldRenderers<LayoutName<typeof LANGUAGE_LAYOUT>, SuggestionProps>;

const LanguageFields = withFieldGroup({
  defaultValues: EMPTY_LANGUAGE,
  props: NO_SUGGESTIONS,
  render: function LanguageFields({ group, suggestions, placeholder }) {
    return (
      <FieldRows
        rows={LANGUAGE_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => LANGUAGE_FIELDS[name]({ suggestions, placeholder })}
          </group.AppField>
        )}
      />
    );
  },
});

export const LanguagesSection = withForm({
  ...resumeFormOptions,
  render: function LanguagesSection({ form }) {
    const meta = useStore(form.store, (state) => state.values.meta);
    const words = cvWords(cvLanguage({ meta }));
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="languages" />
        <form.Field name="languages" mode="array">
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
                messages={ENTRY_MESSAGES.language}
                onAdd={() => field.pushValue({})}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove }) => (
                  <EntryCard
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.languages?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={entryTitle(
                              [entry?.language],
                              ENTRY_MESSAGES.language.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.language}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.languages?.[index]}
                      >
                        {(entry) => (
                          <EntryHeader
                            title={entryTitle(
                              [entry?.language],
                              ENTRY_MESSAGES.language.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.language}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {isRecordOrMissing(entries[index]) ? (
                      <LanguageFields
                        key={index}
                        form={form}
                        fields={`languages[${index}]`}
                        suggestions={words.fluencySuggestions}
                        placeholder={m.form_example({
                          text: words.fluencyExample,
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
