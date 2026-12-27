import { useId } from "react";

import { languageName } from "#/features/languages/language-name";
import { changeUiLanguage } from "#/features/languages/ui-language";
import { m } from "#/paraglide/messages.js";
import { getLocale, locales } from "#/paraglide/runtime.js";
import { LanguageCode } from "#/shared/components/language-code";
import { OptionList, OptionRow } from "#/shared/components/option-list";

export function UiLanguageField({
  legend = m.languages_ui_language_legend(),
}: {
  legend?: string;
}) {
  const id = useId();

  return (
    <OptionList
      legend={legend}
      value={getLocale()}
      onValueChange={changeUiLanguage}
    >
      {locales.map((locale) => (
        <OptionRow
          key={locale}
          id={`${id}-${locale}`}
          value={locale}
          lang={locale}
          icon={<LanguageCode code={locale} />}
        >
          {languageName(locale)}
        </OptionRow>
      ))}
    </OptionList>
  );
}
