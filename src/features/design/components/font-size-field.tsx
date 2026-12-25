import { OptionCards } from "#/features/design/components/option-cards";
import type { CardOption } from "#/features/design/constants";
import type { FontSize } from "#/features/resume/settings-schema";
import { BODY_SIZE_PT } from "#/features/templates/constants";
import { m } from "#/paraglide/messages.js";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "#/shared/components/ui/field";

const FONT_SIZE_OPTIONS = [
  {
    value: "small",
    title: m.design_font_size_small,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.small })],
  },
  {
    value: "normal",
    title: m.design_font_size_normal,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.normal })],
  },
  {
    value: "large",
    title: m.design_font_size_large,
    details: () => [m.design_font_size_points({ points: BODY_SIZE_PT.large })],
  },
] as const satisfies readonly CardOption<FontSize>[];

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
