import type { ReactNode } from "react";

import {
  descriptionIdOf,
  warningsIdOf,
} from "#/features/resume-form/fields/field-messages";
import { FieldWarnings } from "#/features/resume-form/fields/field-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import type { FieldWarning } from "#/features/resume-form/resume-warnings-validator";
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "#/shared/components/ui/field";

type FieldShellProps = {
  id: string;
  label: string;
  htmlFor?: string;
  description?: string;
  warnings: FieldWarning[];
  isInvalid: boolean;
  children: ReactNode;
};

export function FieldShell({
  id,
  label,
  htmlFor,
  description,
  warnings,
  isInvalid,
  children,
}: FieldShellProps) {
  const field = useFieldContext<unknown>();
  return (
    <Field
      data-field={field.name}
      data-invalid={isInvalid || undefined}
      className="gap-1.5 data-[invalid=true]:text-warning"
    >
      <div className="flex">
        {htmlFor === undefined ? (
          <FieldTitle>{label}</FieldTitle>
        ) : (
          <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
        )}
      </div>
      {children}
      {description ? (
        <FieldDescription id={descriptionIdOf(id)}>
          {description}
        </FieldDescription>
      ) : null}
      <FieldWarnings id={warningsIdOf(id)} warnings={warnings} />
    </Field>
  );
}
