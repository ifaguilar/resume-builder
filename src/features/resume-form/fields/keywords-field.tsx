import { cn } from "cn";
import { Trash2Icon } from "lucide-react";
import * as motion from "motion/react-m";
import { use, useId, useRef, useState } from "react";
import type { KeyboardEvent, Ref } from "react";
import { flushSync } from "react-dom";

import { LabeledGroup } from "#/features/resume-form/components/labeled-group";
import { RemoveButton } from "#/features/resume-form/components/remove-button";
import {
  KEYWORD_COMMIT_KEYS,
  KEYWORD_SEPARATOR,
} from "#/features/resume-form/constants";
import {
  describedBy,
  warningsIdOf,
} from "#/features/resume-form/fields/field-messages";
import { FieldWarnings } from "#/features/resume-form/fields/field-warnings";
import {
  addKeywords,
  replaceKeyword,
} from "#/features/resume-form/fields/keyword-list";
import { StoredValueCard } from "#/features/resume-form/fields/stored-value-card";
import { useVisibleWarnings } from "#/features/resume-form/fields/use-visible-warnings";
import { useFieldContext } from "#/features/resume-form/form-context";
import { moveItem, removeItem } from "#/features/resume-form/list-keys";
import { useListKeys } from "#/features/resume-form/use-list-keys";
import { isListOrMissing, textValue } from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { ReorderMenu } from "#/shared/components/reorder-menu";
import { SortableItemContext } from "#/shared/components/sortable-item-context";
import { SortableItem, SortableList } from "#/shared/components/sortable-list";
import { Input } from "#/shared/components/ui/input";
import { ENTER_KEY, ESCAPE_KEY } from "#/shared/constants";
import { listItemPresence } from "#/shared/lib/motion-transitions";

type KeywordsFieldProps = {
  label: string;
  placeholder?: string;
  description?: string;
};

function findExisting(
  current: readonly string[],
  candidates: readonly string[],
): string | undefined {
  const keys = new Set(
    current.map((keyword) => textValue(keyword).toLowerCase()),
  );
  return candidates
    .map((candidate) => candidate.trim())
    .find((keyword) => keys.has(keyword.toLowerCase()));
}

export function KeywordsField(props: KeywordsFieldProps) {
  const field = useFieldContext<string[] | undefined>();
  const { warnings } = useVisibleWarnings(field);
  const value: unknown = field.state.value;
  if (isListOrMissing(value)) {
    return <KeywordList {...props} />;
  }

  const keywords =
    typeof value === "string"
      ? addKeywords([], value.split(KEYWORD_SEPARATOR))
      : undefined;
  return (
    <StoredValueCard
      label={props.label}
      fieldName={field.name}
      value={value}
      warnings={warnings}
      onConvert={
        keywords
          ? () => field.handleChange(keywords.length > 0 ? keywords : undefined)
          : undefined
      }
      onClear={() => field.handleChange(undefined)}
    />
  );
}

function KeywordList({ label, placeholder, description }: KeywordsFieldProps) {
  const field = useFieldContext<string[] | undefined>();
  const { warnings, isInvalid, focusProps } = useVisibleWarnings(field);
  const items = field.state.value ?? [];
  const keys = useListKeys(items.length);
  const announce = use(AnnounceContext);
  const [draft, setDraft] = useState("");
  const id = useId();
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const addInput = useRef<HTMLInputElement>(null);

  function focusKeyword(index: number, length: number) {
    const target = index < length ? inputs.current[index] : addInput.current;
    target?.focus();
  }

  function add(candidates: string[]) {
    const existing = findExisting(items, candidates);
    if (existing) {
      announce(m.form_keyword_exists({ keyword: existing }));
    }
    const next = addKeywords(items, candidates);
    if (next.length === items.length) {
      return;
    }
    field.handleChange(next);
    keys.insert(items.length, next.length - items.length);
  }

  function handleDraftChange(text: string) {
    const parts = text.split(KEYWORD_SEPARATOR);
    const last = parts.pop() ?? "";
    if (parts.length > 0) {
      add(parts);
    }
    setDraft(last);
  }

  function handleDraftKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!KEYWORD_COMMIT_KEYS.includes(event.key)) {
      return;
    }
    event.preventDefault();
    add([draft]);
    setDraft("");
  }

  function edit(index: number, text: string, refocus: boolean) {
    if (text.trim() === textValue(items[index])) {
      return;
    }
    const { items: next, count } = replaceKeyword(items, index, text);
    if (count === 0 && text.trim() !== "") {
      announce(m.form_keyword_exists({ keyword: text.trim() }));
    }
    if (count === 1) {
      field.handleChange(next);
      return;
    }
    flushSync(() => {
      field.handleChange(next.length > 0 ? next : undefined);
      keys.remove(index);
      if (count > 1) {
        keys.insert(index, count);
      }
    });
    if (refocus) {
      focusKeyword(count > 1 ? index + count - 1 : index, next.length);
    }
  }

  function remove(index: number) {
    const next = removeItem(items, index);
    flushSync(() => {
      field.handleChange(next.length > 0 ? next : undefined);
      keys.remove(index);
    });
    focusKeyword(index, next.length);
  }

  function move(from: number, to: number) {
    field.handleChange(moveItem(items, from, to));
    keys.move(from, to);
    announce(
      m.form_keyword_moved({
        keyword: textValue(items[from]),
        position: to + 1,
        count: items.length,
      }),
    );
  }

  return (
    <LabeledGroup
      title={label}
      fieldName={field.name}
      description={description}
      className="flex flex-col gap-1.5"
    >
      <div className="flex flex-col">
        <SortableList onMove={move}>
          {keys.keys.map((key, index) => (
            <SortableItem
              key={key}
              id={key}
              index={index}
              count={items.length}
              onMove={move}
            >
              <KeywordRow
                inputRef={(element) => {
                  inputs.current[index] = element;
                  return () => {
                    if (inputs.current[index] === element) {
                      inputs.current[index] = null;
                    }
                  };
                }}
                label={m.form_keyword_label({
                  list: label,
                  position: index + 1,
                })}
                value={textValue(items[index])}
                onCommit={(text, refocus) => edit(index, text, refocus)}
                onRemove={() => remove(index)}
                onFocus={focusProps.onFocus}
                onBlur={focusProps.onBlur}
              />
            </SortableItem>
          ))}
        </SortableList>
        <div className="flex items-center gap-2">
          <Input
            ref={addInput}
            aria-label={m.form_add_keyword({ list: label })}
            aria-invalid={isInvalid || undefined}
            aria-describedby={describedBy(id, { warnings })}
            value={draft}
            placeholder={placeholder}
            className="h-8 min-w-0 border-foreground/15 bg-background shadow-xs aria-invalid:border-warning aria-invalid:ring-warning/20 dark:bg-input/30 dark:aria-invalid:border-warning/50 dark:aria-invalid:ring-warning/40"
            onChange={(event) => handleDraftChange(event.target.value)}
            onKeyDown={handleDraftKeyDown}
            onFocus={focusProps.onFocus}
            onBlur={() => {
              add([draft]);
              setDraft("");
              focusProps.onBlur();
            }}
          />
          <span className="w-18 shrink-0" />
        </div>
      </div>
      <FieldWarnings id={warningsIdOf(id)} warnings={warnings} />
    </LabeledGroup>
  );
}

type KeywordRowProps = {
  inputRef: Ref<HTMLInputElement>;
  label: string;
  value: string;
  onCommit: (text: string, refocus: boolean) => void;
  onRemove: () => void;
  onFocus: () => void;
  onBlur: () => void;
};

function KeywordRow({
  inputRef,
  label,
  value,
  onCommit,
  onRemove,
  onFocus,
  onBlur,
}: KeywordRowProps) {
  const item = use(SortableItemContext);
  const [text, setText] = useState(value);
  const [shownValue, setShownValue] = useState(value);
  if (shownValue !== value) {
    setShownValue(value);
    setText(value);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === ENTER_KEY) {
      event.preventDefault();
      onCommit(text, true);
    } else if (event.key === ESCAPE_KEY) {
      setText(value);
    }
  }

  return (
    <motion.div
      ref={item?.ref}
      {...listItemPresence}
      className={cn(
        "mb-1.5 flex items-center gap-2 rounded-lg data-dnd-placeholder:visible! data-dnd-placeholder:bg-primary/5 data-dnd-placeholder:outline-2 data-dnd-placeholder:-outline-offset-2 data-dnd-placeholder:outline-primary/50 data-dnd-placeholder:outline-dashed data-dnd-placeholder:*:invisible",
        item?.isDragging &&
          "relative z-10 bg-background shadow-lg ring-1 ring-primary/30",
      )}
    >
      <Input
        ref={inputRef}
        aria-label={label}
        value={text}
        className={cn(
          "h-8 min-w-0 border-foreground/15 bg-background shadow-xs dark:bg-input/30",
          item?.isDragging && "border-transparent shadow-none",
        )}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={() => {
          if (item?.isPresent !== false) {
            onCommit(text, false);
          }
          onBlur();
        }}
      />
      <ReorderMenu label={m.form_reorder_keyword({ keyword: value })} />
      <IconTooltip label={m.form_remove_keyword({ keyword: value })}>
        <RemoveButton onClick={onRemove}>
          <Trash2Icon />
        </RemoveButton>
      </IconTooltip>
    </motion.div>
  );
}
