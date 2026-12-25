import { OptionCards } from "#/features/design/components/option-cards";
import { SPACING_OPTIONS } from "#/features/design/constants";
import type { Spacing } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "#/shared/components/ui/field";

export function SpacingField({
  value,
  onChange,
}: {
  value: Spacing;
  onChange: (value: Spacing) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_spacing_legend()}</FieldLegend>
      <FieldDescription>{m.design_spacing_tip()}</FieldDescription>
      <OptionCards
        options={SPACING_OPTIONS}
        value={value}
        onChange={onChange}
        className="grid-cols-1 @lg/form:grid-cols-3"
      />
    </FieldSet>
  );
}
