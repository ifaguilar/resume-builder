import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";

import { parseColorScheme } from "#/features/color-scheme/color-scheme";
import { COLOR_SCHEMES } from "#/features/color-scheme/constants";
import type { ColorScheme } from "#/features/color-scheme/constants";
import {
  setColorScheme,
  useColorScheme,
} from "#/features/color-scheme/use-color-scheme";
import { m } from "#/paraglide/messages.js";
import { OptionList, OptionRow } from "#/shared/components/option-list";

const SCHEME_OPTIONS = {
  light: { label: m.color_scheme_light, Icon: SunIcon },
  dark: { label: m.color_scheme_dark, Icon: MoonIcon },
  system: { label: m.color_scheme_system, Icon: MonitorIcon },
} satisfies Record<ColorScheme, { label: () => string; Icon: LucideIcon }>;

export function ColorSchemeField() {
  const scheme = useColorScheme();
  const id = useId();

  return (
    <OptionList
      legend={m.color_scheme_legend()}
      value={scheme}
      onValueChange={(next) => setColorScheme(parseColorScheme(next))}
    >
      {COLOR_SCHEMES.map((option) => {
        const { label, Icon } = SCHEME_OPTIONS[option];
        return (
          <OptionRow
            key={option}
            id={`${id}-${option}`}
            value={option}
            icon={<Icon className="size-4" />}
          >
            {label()}
          </OptionRow>
        );
      })}
    </OptionList>
  );
}
