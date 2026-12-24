import { SettingsIcon } from "lucide-react";

import { ColorSchemeField } from "#/features/color-scheme/color-scheme-field";
import { UiLanguageField } from "#/features/languages/components/ui-language-field";
import type { SettingsPanelProps } from "#/features/settings/components/settings-menu";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "#/shared/components/ui/popover";

export function SettingsPopover({
  open,
  onOpenChange,
  finalFocus,
  extra,
}: SettingsPanelProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <IconTooltip label={m.settings_button()}>
        <PopoverTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <SettingsIcon />
        </PopoverTrigger>
      </IconTooltip>
      <PopoverContent
        finalFocus={finalFocus}
        align="end"
        className="w-60 gap-6"
      >
        <PopoverTitle className="sr-only">{m.settings_button()}</PopoverTitle>
        <UiLanguageField />
        <ColorSchemeField />
        {extra}
      </PopoverContent>
    </Popover>
  );
}
