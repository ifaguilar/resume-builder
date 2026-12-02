import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { use, useId } from "react";

import { parseColorScheme } from "#/features/color-scheme/color-scheme";
import { ColorSchemeContext } from "#/features/color-scheme/color-scheme-context";
import { COLOR_SCHEMES } from "#/features/color-scheme/constants";
import type { ColorScheme } from "#/features/color-scheme/constants";
import { m } from "#/paraglide/messages.js";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

const SCHEME_OPTIONS = {
  light: { label: m.color_scheme_light, Icon: SunIcon },
  dark: { label: m.color_scheme_dark, Icon: MoonIcon },
  system: { label: m.color_scheme_system, Icon: MonitorIcon },
} satisfies Record<ColorScheme, { label: () => string; Icon: LucideIcon }>;

export function ColorSchemeField() {
  const { scheme, setScheme } = use(ColorSchemeContext);
  const id = useId();

  return (
    <FieldSet>
      <FieldLegend variant="label">{m.color_scheme_legend()}</FieldLegend>
      <RadioGroup
        value={scheme}
        onValueChange={(next) => setScheme(parseColorScheme(next))}
        className="grid-cols-3"
      >
        {COLOR_SCHEMES.map((option) => {
          const { label, Icon } = SCHEME_OPTIONS[option];
          return (
            <FieldLabel key={option} htmlFor={`${id}-${option}`}>
              {/* Three across: the card's checked look and focus ring stand
                  in for the radio dot, which stays for keyboards and
                  screen readers. */}
              <Field className="items-center gap-2">
                <Icon className="size-4 text-muted-foreground" aria-hidden />
                <FieldTitle className="justify-center">{label()}</FieldTitle>
                <RadioGroupItem
                  value={option}
                  id={`${id}-${option}`}
                  className="sr-only"
                />
              </Field>
            </FieldLabel>
          );
        })}
      </RadioGroup>
    </FieldSet>
  );
}
