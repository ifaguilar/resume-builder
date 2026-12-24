import { useId } from "react";

import { commitIfChanged } from "#/features/resume-form/fields/commit-if-changed";
import {
  describedBy,
  descriptionIdOf,
} from "#/features/resume-form/fields/field-messages";
import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { toOptionalText } from "#/features/resume-form/to-optional-text";
import { textValue } from "#/features/resume/stored-value";
import { joinIds } from "#/features/rich-text/join-ids";
import { RichTextEditor } from "#/features/rich-text/rich-text-editor";
import { RichTextFooter } from "#/features/rich-text/rich-text-footer";

type RichTextFieldProps = {
  label: string;
  description?: string;
  placeholder?: string;
  lengthLimit: number;
};

export function RichTextField({
  label,
  description,
  placeholder,
  lengthLimit,
}: RichTextFieldProps) {
  const field = useFieldContext<unknown>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const id = useId();
  const counterId = `${id}-count`;
  const value = textValue(field.state.value);

  return (
    <FieldShell id={id} label={label} warnings={warnings} isInvalid={isInvalid}>
      <RichTextEditor
        value={value}
        label={label}
        placeholder={placeholder}
        invalid={isInvalid}
        describedBy={joinIds(
          describedBy(id, { description, warnings }),
          counterId,
        )}
        onChange={(markdown) => field.handleChange(toOptionalText(markdown))}
        onFocus={focusProps.onFocus}
        onBlur={() => {
          commitIfChanged(field);
          focusProps.onBlur();
        }}
      />
      <RichTextFooter
        description={description}
        descriptionId={descriptionIdOf(id)}
        counterId={counterId}
        countedText={value}
        limit={lengthLimit}
      />
    </FieldShell>
  );
}
