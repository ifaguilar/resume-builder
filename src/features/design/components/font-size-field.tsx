import { OptionCards } from "#/features/design/components/option-cards";
import { FONT_SIZE_OPTIONS } from "#/features/design/constants";
import type { FontSize } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "#/shared/components/ui/field";

export function FontSizeField({
  value,
  onChange,
}: {
  value: FontSize;
  onChange: (value: FontSize) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_font_size_legend()}</FieldLegend>
      <FieldDescription>{m.design_font_size_tip()}</FieldDescription>
      <OptionCards
        options={FONT_SIZE_OPTIONS}
        value={value}
        onChange={onChange}
        className="grid-cols-1 @lg/form:grid-cols-3"
      />
    </FieldSet>
  );
}
