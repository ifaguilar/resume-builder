import { useId } from "react";

import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { TextField } from "#/features/resume-form/fields/text-field";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { toOptionalText } from "#/features/resume-form/to-optional-text";
import { formatLocation } from "#/features/resume/format-location";
import type { Location } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { FieldDescription } from "#/shared/components/ui/field";
import { isRecord } from "#/shared/lib/is-record";

type LocationFieldProps = {
  label: string;
  placeholder?: string;
  description?: string;
};

export function LocationField({
  label,
  placeholder,
  description,
}: LocationFieldProps) {
  const field = useFieldContext<string | Location | undefined>();
  const value = field.state.value;

  if (!isRecord(value)) {
    return (
      <TextField
        label={label}
        placeholder={placeholder}
        description={description}
      />
    );
  }
  return <StructuredLocation label={label} location={value} />;
}

function StructuredLocation({
  label,
  location,
}: {
  label: string;
  location: Location;
}) {
  const field = useFieldContext<string | Location | undefined>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const id = useId();
  const text = formatLocation(location);

  return (
    <FieldShell id={id} label={label} warnings={warnings} isInvalid={isInvalid}>
      <p>{text || m.form_location_empty_address()}</p>
      <FieldDescription>{m.form_location_structured()}</FieldDescription>
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => field.handleChange(toOptionalText(text))}
        {...focusProps}
      >
        {m.form_location_convert()}
      </Button>
    </FieldShell>
  );
}
