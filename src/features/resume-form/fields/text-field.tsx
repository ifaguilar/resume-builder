import { useId } from "react";

import { commitIfChanged } from "#/features/resume-form/fields/commit-if-changed";
import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { toOptionalText } from "#/features/resume-form/to-optional-text";
import { textValue } from "#/features/resume/stored-value";
import { withHttps } from "#/features/resume/with-https";
import { Input } from "#/shared/components/ui/input";
import { Textarea } from "#/shared/components/ui/textarea";

type TextFieldProps = {
  label: string;
  description?: string;
  placeholder?: string;
} & (
  | {
      multiline?: false;
      type?: "text" | "email" | "tel" | "url";
      autoComplete?: string;
    }
  | { multiline: true; type?: never; autoComplete?: never }
);

export function TextField({
  label,
  description,
  placeholder,
  multiline = false,
  type = "text",
  autoComplete,
}: TextFieldProps) {
  const field = useFieldContext<unknown>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const id = useId();
  const Control = multiline ? Textarea : Input;

  return (
    <FieldShell
      label={label}
      htmlFor={id}
      description={description}
      warnings={warnings}
      isInvalid={isInvalid}
    >
      <Control
        id={id}
        name={field.name}
        type={multiline ? undefined : type}
        autoComplete={autoComplete}
        value={textValue(field.state.value)}
        placeholder={placeholder}
        aria-invalid={isInvalid || undefined}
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
