import { LanguagesIcon, SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";

import { parseColorScheme } from "#/features/color-scheme/color-scheme";
import { COLOR_SCHEMES } from "#/features/color-scheme/constants";
import { SCHEME_OPTIONS } from "#/features/color-scheme/scheme-options";
import {
  setColorScheme,
  useColorScheme,
} from "#/features/color-scheme/use-color-scheme";
import { languageName } from "#/features/languages/language-name";
import { changeUiLanguage } from "#/features/languages/ui-language";
import { m } from "#/paraglide/messages.js";
import { getLocale, locales } from "#/paraglide/runtime.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { LanguageCode } from "#/shared/components/language-code";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";

function SettingList({
  compact,
  icon,
  label,
  current,
  value,
  onChange,
  children,
}: {
  compact: boolean;
  icon: ReactNode;
  label: string;
  current: string;
  value: string;
  onChange: (next: unknown) => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        {icon}
        <span className="flex-1">{label}</span>
        <span className="text-muted-foreground">{current}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        side={compact ? "bottom" : "left"}
        className="w-48"
      >
        <DropdownMenuRadioGroup
          aria-label={label}
          value={value}
          onValueChange={onChange}
        >
          {children}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

export function SettingsMenu({
  compact,
  extra,
}: {
  compact: boolean;
  extra: ReactNode;
}) {
  const language = getLocale();
  const scheme = useColorScheme();
  const { label: schemeLabel, Icon: SchemeIcon } = SCHEME_OPTIONS[scheme];

  return (
    <DropdownMenu>
      <IconTooltip label={m.settings_button()}>
        <DropdownMenuTrigger render={<Button variant="outline" size="icon" />}>
          <SettingsIcon />
        </DropdownMenuTrigger>
      </IconTooltip>
      <DropdownMenuContent align="end" className="w-72">
        <SettingList
          compact={compact}
          icon={<LanguagesIcon />}
          label={m.languages_ui_language_legend()}
          current={languageName(language)}
          value={language}
          onChange={changeUiLanguage}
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
        </SettingList>
        <SettingList
          compact={compact}
          icon={<SchemeIcon />}
          label={m.color_scheme_legend()}
          current={schemeLabel()}
          value={scheme}
          onChange={(next) => setColorScheme(parseColorScheme(next))}
        >
          {COLOR_SCHEMES.map((option) => {
            const { label, Icon } = SCHEME_OPTIONS[option];
            return (
              <DropdownMenuRadioItem key={option} value={option}>
                <Icon />
                {label()}
              </DropdownMenuRadioItem>
            );
          })}
        </SettingList>
        {extra}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
