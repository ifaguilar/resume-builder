import { useId } from "react";

import {
  TEMPLATE_IMAGE_HEIGHT,
  TEMPLATE_IMAGE_WIDTH,
  TEMPLATE_OPTIONS,
} from "#/features/design/constants";
import type { TemplateId } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  Field,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

export function TemplateField({
  value,
  onChange,
}: {
  value: TemplateId;
  onChange: (value: TemplateId) => void;
}) {
  const id = useId();

  return (
    <FieldSet>
      <FieldLegend className="sr-only">{m.design_template_title()}</FieldLegend>
      <RadioGroup
        value={value}
        onValueChange={(next) => {
          const option = TEMPLATE_OPTIONS.find((item) => item.value === next);
          if (option) {
            onChange(option.value);
          }
        }}
        className="grid-cols-2"
      >
        {TEMPLATE_OPTIONS.map((option) => (
          <FieldLabel key={option.value} htmlFor={`${id}-${option.value}`}>
            <Field>
              <img
                src={option.image}
                alt=""
                width={TEMPLATE_IMAGE_WIDTH}
                height={TEMPLATE_IMAGE_HEIGHT}
                decoding="async"
                className="rounded-sm bg-white ring-1 ring-neutral-950/10 dark:ring-white/10"
              />
              <div className="flex items-center justify-between gap-2">
                <FieldTitle>{option.title()}</FieldTitle>
                <RadioGroupItem
                  value={option.value}
                  id={`${id}-${option.value}`}
                />
              </div>
            </Field>
          </FieldLabel>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
