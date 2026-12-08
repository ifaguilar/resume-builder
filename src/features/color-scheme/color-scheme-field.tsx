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
  const scheme = useColorScheme();
  const id = useId();

  return (
    <FieldSet>
      <FieldLegend variant="label">{m.color_scheme_legend()}</FieldLegend>
      <RadioGroup
        value={scheme}
        onValueChange={(next) => setColorScheme(parseColorScheme(next))}
        className="grid-cols-3"
      >
        {COLOR_SCHEMES.map((option) => {
          const { label, Icon } = SCHEME_OPTIONS[option];
          return (
            <FieldLabel
              key={option}
              htmlFor={`${id}-${option}`}
              className="aspect-square"
            >
              <Field className="h-full items-center justify-center gap-2">
                <Icon
                  className="size-6 shrink-0 text-muted-foreground group-has-data-checked/field-label:text-primary"
                  aria-hidden
                />
                <FieldTitle className="justify-center">{label()}</FieldTitle>
                <RadioGroupItem
                  value={option}
                  id={`${id}-${option}`}
                  className="sr-only absolute"
                />
              </Field>
            </FieldLabel>
          );
        })}
      </RadioGroup>
    </FieldSet>
  );
}
