import type { CompletenessItem } from "#/features/resume-form/completeness";
import { fieldTargets } from "#/features/resume-form/field-targets";

export function focusTarget(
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
