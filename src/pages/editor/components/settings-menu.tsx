import { LanguagesIcon, SettingsIcon } from "lucide-react";
import type { ReactNode } from "react";

import { SchemeMenuOptions } from "#/features/color-scheme/scheme-menu-options";
import { SCHEME_OPTIONS } from "#/features/color-scheme/scheme-options";
import { useColorScheme } from "#/features/color-scheme/use-color-scheme";
import { LanguageMenuOptions } from "#/features/languages/components/language-menu-options";
import { languageName } from "#/features/languages/language-name";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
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
  children,
}: {
  compact: boolean;
  icon: ReactNode;
  label: string;
  current: string;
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
        {children}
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
        >
          <LanguageMenuOptions />
        </SettingList>
        <SettingList
          compact={compact}
          icon={<SchemeIcon />}
          label={m.color_scheme_legend()}
          current={schemeLabel()}
        >
          <SchemeMenuOptions />
        </SettingList>
        {extra}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
