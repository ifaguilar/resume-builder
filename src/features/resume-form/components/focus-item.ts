import { flushSync } from "react-dom";

import type { CompletenessItem } from "#/features/resume-form/completeness";
import type { EntryRevealers } from "#/features/resume-form/components/entry-reveal-context";
import { entryRef, fieldTargets } from "#/features/resume-form/field-targets";

function focusTarget(
  section: Element,
  item: Pick<CompletenessItem, "path" | "target">,
): HTMLElement | null {
  if (item.target === "add") {
    return section.querySelector<HTMLElement>("[data-add-entry]");
  }
  for (const name of fieldTargets(item.path)) {
    const field = section.querySelector(`[data-field="${CSS.escape(name)}"]`);
    if (field) {
      return (
        field.querySelector<HTMLElement>(
          'input:not([type=hidden]), textarea, [contenteditable="true"]',
        ) ?? field.querySelector<HTMLElement>("button:not([disabled])")
      );
    }
  }
  return null;
}

export function revealItem(
  item: Pick<CompletenessItem, "path">,
  revealers: EntryRevealers | null,
) {
  const entry = entryRef(item.path);
  const reveal = entry ? revealers?.get(entry.key) : undefined;
  if (entry && reveal) {
    flushSync(() => reveal(entry.index));
  }
}

export function focusItem(
  section: Element,
  item: Pick<CompletenessItem, "path" | "target">,
) {
  const target = focusTarget(section, item);
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: "center" });
}
