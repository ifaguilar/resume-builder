import { OptionCards } from "#/features/design/components/option-cards";
import { TEMPLATE_OPTIONS } from "#/features/design/constants";
import type { TemplateId } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { FieldLegend, FieldSet } from "#/shared/components/ui/field";

export function TemplateField({
  value,
  onChange,
}: {
  value: TemplateId;
  onChange: (value: TemplateId) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend className="sr-only">{m.design_template_title()}</FieldLegend>
      <OptionCards
        options={TEMPLATE_OPTIONS}
        value={value}
        onChange={onChange}
        className="grid-cols-2"
      />
    </FieldSet>
  );
}
