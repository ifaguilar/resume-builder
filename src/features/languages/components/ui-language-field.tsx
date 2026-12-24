import { useId } from "react";

import { languageName } from "#/features/languages/language-name";
import { m } from "#/paraglide/messages.js";
import { getLocale, locales, setLocale } from "#/paraglide/runtime.js";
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
      onValueChange={(next) => {
        const locale = locales.find((item) => item === next);
        if (locale) {
          void setLocale(locale);
        }
      }}
    >
      {locales.map((locale) => (
        <OptionRow
          key={locale}
          id={`${id}-${locale}`}
          value={locale}
          lang={locale}
          icon={
            <span className="text-xs font-semibold tracking-tight uppercase">
              {locale}
            </span>
          }
        >
          {languageName(locale)}
        </OptionRow>
      ))}
    </OptionList>
  );
}
