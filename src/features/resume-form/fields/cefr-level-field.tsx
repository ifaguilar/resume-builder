import { useId } from "react";

import {
  cefrLevel,
  formatLanguageScale,
} from "#/features/languages/language-scale";
import { describedBy } from "#/features/resume-form/fields/field-messages";
import { FieldShell } from "#/features/resume-form/fields/field-shell";
import { keepValueOnEscape } from "#/features/resume-form/fields/keep-value-on-escape";
import { StoredValueCard } from "#/features/resume-form/fields/stored-value-card";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { CEFR_FRAMEWORK, CEFR_LEVELS } from "#/features/resume/constants";
import type { CefrLevel } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "#/shared/components/ui/combobox";
import { isRecord } from "#/shared/lib/is-record";

const NO_LEVEL = "";
type LevelItem = CefrLevel | typeof NO_LEVEL;
const LEVEL_ITEMS: readonly LevelItem[] = [NO_LEVEL, ...CEFR_LEVELS];

const LEVEL_NAMES = {
  A1: m.form_cefr_a1,
  A2: m.form_cefr_a2,
  B1: m.form_cefr_b1,
  B2: m.form_cefr_b2,
  C1: m.form_cefr_c1,
  C2: m.form_cefr_c2,
} satisfies Record<CefrLevel, () => string>;

export function CefrLevelField({ label }: { label: string }) {
  const field = useFieldContext<unknown>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const id = useId();
  const scale = field.state.value;
  const level = cefrLevel(scale);

  if (scale !== undefined && level === undefined) {
    return (
      <StoredValueCard
        label={label}
        value={isRecord(scale) ? formatLanguageScale(scale) || scale : scale}
        warnings={warnings}
        onClear={() => field.handleChange(undefined)}
      />
    );
  }

  return (
    <FieldShell
      label={label}
      id={id}
      htmlFor={id}
      warnings={warnings}
      isInvalid={isInvalid}
    >
      <Combobox
        items={LEVEL_ITEMS}
        value={level ?? NO_LEVEL}
        onValueChange={(next) => {
          const picked = CEFR_LEVELS.find((item) => item === next);
          field.handleChange(
            picked === undefined
              ? undefined
              : {
                  ...(isRecord(scale) ? scale : {}),
                  framework: CEFR_FRAMEWORK,
                  level: picked,
                },
          );
        }}
        autoHighlight
      >
        <ComboboxInput
          id={id}
          name={field.name}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy(id, { warnings })}
          className="w-full border-foreground/15 bg-background shadow-xs dark:bg-input/30"
          onKeyDown={keepValueOnEscape}
          {...focusProps}
        />
        <ComboboxContent className="min-w-56">
          <ComboboxList>
            {(item: LevelItem) => (
              <ComboboxItem key={item} value={item}>
                {item === NO_LEVEL ? (
                  <span className="text-muted-foreground">
                    {m.form_cefr_none()}
                  </span>
                ) : (
                  <>
                    <span className="font-medium">{item}</span>
                    <span className="text-muted-foreground">
                      {LEVEL_NAMES[item]()}
                    </span>
                  </>
                )}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FieldShell>
  );
}
