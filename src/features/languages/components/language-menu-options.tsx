import { languageName } from "#/features/languages/language-name";
import { changeUiLanguage } from "#/features/languages/ui-language";
import { m } from "#/paraglide/messages.js";
import { getLocale, locales } from "#/paraglide/runtime.js";
import { LanguageCode } from "#/shared/components/language-code";
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "#/shared/components/ui/dropdown-menu";

export function LanguageMenuOptions() {
  return (
    <DropdownMenuRadioGroup
      aria-label={m.languages_ui_language_legend()}
      value={getLocale()}
      onValueChange={changeUiLanguage}
    >
      {locales.map((locale) => (
        <DropdownMenuRadioItem
          key={locale}
          value={locale}
          lang={locale}
          closeOnClick
        >
          <LanguageCode
            code={locale}
            className="font-medium text-muted-foreground"
          />
          {languageName(locale)}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}
