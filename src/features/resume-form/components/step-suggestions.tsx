import { useStore } from "@tanstack/react-form";
import { LightbulbIcon } from "lucide-react";
import { use, useState } from "react";
import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

import { EntryRevealContext } from "#/features/resume-form/components/entry-reveal-context";
import { focusTarget } from "#/features/resume-form/components/focus-target";
import { useFocusedField } from "#/features/resume-form/components/use-focused-field";
import type { SectionStepId } from "#/features/resume-form/steps";
import {
  sameSuggestionItems,
  stepSuggestionItems,
  withHeldItems,
} from "#/features/resume-form/suggestion-items";
import type { SuggestionItem } from "#/features/resume-form/suggestion-items";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { m } from "#/paraglide/messages.js";

type StepSuggestionsProps = {
  store: ResumeForm["store"];
  step: SectionStepId;
};

export function StepSuggestions({ store, step }: StepSuggestionsProps) {
  const items = useStore(
    store,
    (state) => stepSuggestionItems(state.values, step),
    sameSuggestionItems,
  );
  const focused = useFocusedField();
  const [shown, setShown] = useState(items);
  const next = withHeldItems(shown, items, focused);
  if (!sameSuggestionItems(next, shown)) {
    setShown(next);
  }
  const revealers = use(EntryRevealContext);
  if (next.length === 0) {
    return null;
  }

  function focusItem(item: SuggestionItem, event: MouseEvent<HTMLElement>) {
    const { entry } = item;
    const reveal = entry ? revealers?.get(entry.key) : undefined;
    if (entry && reveal) {
      flushSync(() => reveal(entry.index));
    }
    const section = event.currentTarget.closest("[data-step-section]");
    const target = section ? focusTarget(section, item) : null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }

  return (
    <div className="flex gap-2 rounded-xl border bg-muted/40 p-3 text-sm">
      <LightbulbIcon
        aria-hidden
        className="mt-0.5 size-4 shrink-0 text-muted-foreground"
      />
      <ul
        aria-label={m.form_suggestions_label()}
        className="flex flex-col gap-1"
      >
        {next.map((item) => (
          <li key={item.path.join()}>
            <button
              type="button"
              className="rounded-sm text-left underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              onClick={(event) => focusItem(item, event)}
            >
              {item.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
