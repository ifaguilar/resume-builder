import { useId, useState } from "react";

import { BULLET_LENGTH_LIMIT } from "#/features/resume-form/constants";
import {
  describedBy,
  descriptionIdOf,
} from "#/features/resume-form/fields/field-messages";
import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { StoredValueCard } from "#/features/resume-form/fields/stored-value-card";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { isListOrMissing, textValue } from "#/features/resume/stored-value";
import { tidyBullets, toBulletLines } from "#/features/rich-text/bullet-list";
import { BulletListEditor } from "#/features/rich-text/bullet-list-editor";
import { joinIds } from "#/features/rich-text/join-ids";
import { printedLength } from "#/features/rich-text/length-counter";
import { RichTextFooter } from "#/features/rich-text/rich-text-footer";

type HighlightsFieldProps = {
  label: string;
  description?: string;
  placeholder?: string;
};

export function HighlightsField(props: HighlightsFieldProps) {
  const field = useFieldContext<unknown[] | undefined>();
  const { warnings } = useVisibleWarnings(field);
  const value: unknown = field.state.value;
  if (isListOrMissing(value)) {
    return <BulletList {...props} />;
  }

  const lines = typeof value === "string" ? toBulletLines(value) : undefined;
  return (
    <StoredValueCard
      label={props.label}
      fieldName={field.name}
      value={value}
      warnings={warnings}
      onConvert={
        lines
          ? () => field.handleChange(lines.length > 0 ? lines : undefined)
          : undefined
      }
      onClear={() => field.handleChange(undefined)}
    />
  );
}

function longest(items: readonly string[]): string {
  return items.reduce(
    (best, item) => (printedLength(item) > printedLength(best) ? item : best),
    "",
  );
}

function sameItems(first: readonly unknown[], second: readonly unknown[]) {
  return (
    first.length === second.length &&
    first.every((item, index) => item === second[index])
  );
}

function BulletList({ label, description, placeholder }: HighlightsFieldProps) {
  const field = useFieldContext<unknown[] | undefined>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const [activeItem, setActiveItem] = useState<number | null>(null);
  const id = useId();
  const counterId = `${id}-count`;
  const items = (field.state.value ?? []).map(textValue);

  function commit() {
    const current = field.state.value;
    if (!Array.isArray(current)) {
      return;
    }
    const next = tidyBullets(current);
    if (!sameItems(next, current)) {
      field.handleChange(next.length > 0 ? next : undefined);
    }
  }

  return (
    <FieldShell id={id} label={label} warnings={warnings} isInvalid={isInvalid}>
      <BulletListEditor
        items={items}
        label={label}
        placeholder={placeholder}
        invalid={isInvalid}
        describedBy={joinIds(
          describedBy(id, { description, warnings }),
          counterId,
        )}
        onChange={(next) => field.handleChange(next)}
        onActiveItemChange={setActiveItem}
        onFocus={focusProps.onFocus}
        onBlur={() => {
          commit();
          focusProps.onBlur();
        }}
      />
      <RichTextFooter
        description={description}
        descriptionId={descriptionIdOf(id)}
        counterId={counterId}
        countedText={
          activeItem === null ? longest(items) : (items[activeItem] ?? "")
        }
        limit={BULLET_LENGTH_LIMIT}
      />
    </FieldShell>
  );
}
