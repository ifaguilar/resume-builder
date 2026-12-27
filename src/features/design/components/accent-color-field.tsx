import { TriangleAlertIcon } from "lucide-react";
import { useCallback, useId, useState } from "react";

import { accentChoice, parseHexColor } from "#/features/design/accent-color";
import { AccentSwatches } from "#/features/design/components/accent-swatches";
import { CUSTOM_ACCENT } from "#/features/design/constants";
import type { TemplateId } from "#/features/resume/settings-schema";
import { isAccentHardToRead } from "#/features/templates/color-contrast";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { FieldLegend, FieldSet } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";
import { ENTER_KEY, ESCAPE_KEY, PREVIEW_DEBOUNCE_MS } from "#/shared/constants";
import { useDebouncedCommit } from "#/shared/lib/use-debounced-commit";

export function AccentColorField({
  value,
  templateId,
  onChange,
}: {
  value: string;
  templateId: TemplateId;
  onChange: (color: string) => void;
}) {
  const noteId = useId();
  const [color, setColor] = useState(value);
  const [text, setText] = useState(value);
  const [choice, setChoice] = useState(() => accentChoice(value));
  const saver = useDebouncedCommit(onChange, PREVIEW_DEBOUNCE_MS);

  function show(next: string) {
    setColor(next);
    setText(next);
  }

  function commitNow(next: string) {
    show(next);
    saver().cancel();
    onChange(next);
  }

  function choose(next: string) {
    setChoice(next);
    if (next !== CUSTOM_ACCENT) {
      commitNow(next);
    }
  }

  function commitText() {
    const parsed = parseHexColor(text);
    if (parsed) {
      commitNow(parsed);
    } else {
      setText(color);
    }
  }

  const listenForPickerClose = useCallback(
    (node: HTMLInputElement | null) => {
      if (!node) {
        return undefined;
      }
      const flush = () => saver().flush();
      node.addEventListener("change", flush);
      return () => node.removeEventListener("change", flush);
    },
    [saver],
  );

  const lowContrast = isAccentHardToRead(color, templateId);

  return (
    <FieldSet>
      <FieldLegend variant="label">{m.design_accent_legend()}</FieldLegend>
      <AccentSwatches value={choice} onChange={choose} />
      {choice === CUSTOM_ACCENT ? (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <IconTooltip label={m.design_accent_picker_label()}>
              <label
                className="relative size-9 shrink-0 cursor-pointer rounded-full border border-input has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                style={{ backgroundColor: color }}
              >
                <input
                  type="color"
                  className="sr-only"
                  value={color}
                  aria-label={m.design_accent_picker_label()}
                  aria-describedby={lowContrast ? noteId : undefined}
                  onChange={(event) => {
                    show(event.target.value);
                    saver().schedule(event.target.value);
                  }}
                  ref={listenForPickerClose}
                />
              </label>
            </IconTooltip>
            <Input
              value={text}
              spellCheck={false}
              autoComplete="off"
              aria-label={m.design_accent_hex_label()}
              aria-describedby={lowContrast ? noteId : undefined}
              className="w-28 tabular-nums"
              onChange={(event) => setText(event.target.value)}
              onBlur={commitText}
              onKeyDown={(event) => {
                if (event.key === ENTER_KEY) {
                  commitText();
                }
                if (event.key === ESCAPE_KEY) {
                  setText(color);
                }
              }}
            />
          </div>
          {lowContrast ? (
            <p
              id={noteId}
              className="flex items-center gap-2 text-sm text-warning"
            >
              <TriangleAlertIcon className="size-4 shrink-0" aria-hidden />
              {m.design_accent_low_contrast()}
            </p>
          ) : null}
        </>
      ) : null}
    </FieldSet>
  );
}
