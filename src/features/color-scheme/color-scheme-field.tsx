import { useId } from "react";

import { parseColorScheme } from "#/features/color-scheme/color-scheme";
import { COLOR_SCHEMES } from "#/features/color-scheme/constants";
import { SCHEME_OPTIONS } from "#/features/color-scheme/scheme-options";
import {
  setColorScheme,
  useColorScheme,
} from "#/features/color-scheme/use-color-scheme";
import { m } from "#/paraglide/messages.js";
import { OptionList, OptionRow } from "#/shared/components/option-list";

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
