import { useId } from "react";

import { commitIfChanged } from "#/features/resume-form/fields/commit-if-changed";
import { describedBy } from "#/features/resume-form/fields/field-messages";
import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { toOptionalText } from "#/features/resume-form/to-optional-text";
import { textValue } from "#/features/resume/stored-value";
import { withHttps } from "#/features/resume/with-https";
import { Input } from "#/shared/components/ui/input";

type TextFieldProps = {
  label: string;
  description?: string;
  placeholder?: string;
  type?: "text" | "email" | "tel" | "url";
  autoComplete?: string;
};

export function TextField({
  label,
  description,
  placeholder,
  type = "text",
  autoComplete,
}: TextFieldProps) {
  const field = useFieldContext<unknown>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const id = useId();

  return (
    <FieldShell
      label={label}
      id={id}
      htmlFor={id}
      description={description}
      warnings={warnings}
      isInvalid={isInvalid}
    >
      <Input
        id={id}
        name={field.name}
        type={type}
        autoComplete={autoComplete}
        value={textValue(field.state.value)}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
        aria-describedby={describedBy(id, { description, warnings })}
        className="border-foreground/15 bg-background shadow-xs hover:bg-background aria-invalid:border-warning aria-invalid:ring-warning/20 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-warning/50 dark:aria-invalid:ring-warning/40"
        onChange={(event) =>
          field.handleChange(toOptionalText(event.target.value))
        }
        onFocus={focusProps.onFocus}
        onBlur={() => {
          commitIfChanged(field, type === "url" ? withHttps : undefined);
          focusProps.onBlur();
        }}
      />
    </FieldShell>
  );
}
