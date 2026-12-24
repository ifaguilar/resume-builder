import { useId } from "react";

import { FONT_SIZE_OPTIONS } from "#/features/design/constants";
import type { FontSize } from "#/features/resume/settings-schema";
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

export function FontSizeField({
  value,
  onChange,
}: {
  value: FontSize;
  onChange: (value: FontSize) => void;
}) {
  const id = useId();

  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_font_size_legend()}</FieldLegend>
      <FieldDescription>{m.design_font_size_tip()}</FieldDescription>
      <RadioGroup
        value={value}
        onValueChange={(next) => {
          const option = FONT_SIZE_OPTIONS.find((item) => item.value === next);
          if (option) {
            onChange(option.value);
          }
        }}
        className="grid-cols-1 @lg/form:grid-cols-3"
      >
        {FONT_SIZE_OPTIONS.map((option) => (
          <FieldLabel key={option.value} htmlFor={`${id}-${option.value}`}>
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>{option.title()}</FieldTitle>
                <FieldDescription className="tabular-nums">
                  {m.design_font_size_points({ points: option.points })}
                </FieldDescription>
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
