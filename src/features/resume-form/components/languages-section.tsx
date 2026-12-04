import { useStore } from "@tanstack/react-form";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { LANGUAGE_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { AutocompleteField } from "#/features/resume-form/fields/autocomplete-field";
import { CefrLevelField } from "#/features/resume-form/fields/cefr-level-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Language } from "#/features/resume/resume-schema";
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
        <EntrySection
          form={form}
          name="languages"
          messages={ENTRY_MESSAGES.language}
          title={(entry) =>
            entryTitle([entry?.language], ENTRY_MESSAGES.language.untitled())
          }
          renderFields={(index) => (
            <LanguageFields
              key={index}
              form={form}
              fields={`languages[${index}]`}
              suggestions={words.fluencySuggestions}
              placeholder={m.form_example({ text: words.fluencyExample })}
            />
          )}
        />
      </div>
    );
  },
});
