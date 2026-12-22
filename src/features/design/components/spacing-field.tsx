import { useId } from "react";

import { SPACING_OPTIONS } from "#/features/design/constants";
import type { Spacing } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

export function SpacingField({
  value,
  onChange,
}: {
  value: Spacing;
  onChange: (value: Spacing) => void;
}) {
  const id = useId();

  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_spacing_legend()}</FieldLegend>
      <FieldDescription>{m.design_spacing_tip()}</FieldDescription>
      <RadioGroup
        value={value}
        onValueChange={(next) => {
          const option = SPACING_OPTIONS.find((item) => item.value === next);
          if (option) {
            onChange(option.value);
          }
        }}
        className="grid-cols-1 @lg/form:grid-cols-3"
      >
        {SPACING_OPTIONS.map((option) => (
          <FieldLabel key={option.value} htmlFor={`${id}-${option.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{option.title()}</FieldTitle>
              </FieldContent>
              <RadioGroupItem
                value={option.value}
                id={`${id}-${option.value}`}
              />
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
