import { OptionCards } from "#/features/design/components/option-cards";
import { PAGE_SIZE_OPTIONS } from "#/features/design/constants";
import type { PageSize } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import {
  FieldDescription,
  FieldLegend,
  FieldSet,
} from "#/shared/components/ui/field";

export function PageSizeField({
  value,
  onChange,
}: {
  value: PageSize;
  onChange: (value: PageSize) => void;
}) {
  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_page_size_legend()}</FieldLegend>
      <FieldDescription>{m.design_page_size_tip()}</FieldDescription>
      <OptionCards
        options={PAGE_SIZE_OPTIONS}
        value={value}
        onChange={onChange}
        className="grid-cols-1 @lg/form:grid-cols-2"
      />
    </FieldSet>
  );
}
