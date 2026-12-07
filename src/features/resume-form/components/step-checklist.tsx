import { useStore } from "@tanstack/react-form";
import { cn } from "cn";
import { CheckIcon } from "lucide-react";
import { use } from "react";
import type { MouseEvent } from "react";
import { flushSync } from "react-dom";

import { completeness, sameItems } from "#/features/resume-form/completeness";
import type {
  CompletenessItem,
  CompletenessKind,
} from "#/features/resume-form/completeness";
import { EntryRevealContext } from "#/features/resume-form/components/entry-reveal-context";
import { focusTarget } from "#/features/resume-form/components/focus-target";
import { GainChip } from "#/features/resume-form/components/gain-chip";
import { ENTRY_TITLES } from "#/features/resume-form/entry-titles";
import { entryAt, entryRef } from "#/features/resume-form/field-targets";
import type { SectionStepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

const ITEM_TEXT: Record<CompletenessKind, (entry: string) => string> = {
  name: () => m.form_suggest_name(),
  headline: () => m.form_suggest_headline(),
  email: () => m.form_suggest_email(),
  phone: () => m.form_suggest_phone(),
  location: () => m.form_suggest_location(),
  summary: () => m.form_suggest_summary(),
  skill: () => m.form_suggest_skill(),
  job: () => m.form_suggest_job(),
  position: (entry) => m.form_suggest_position({ entry }),
  company: (entry) => m.form_suggest_company({ entry }),
  startDate: (entry) => m.form_suggest_start_date({ entry }),
  education: () => m.form_suggest_education(),
  institution: (entry) => m.form_suggest_institution({ entry }),
  degree: (entry) => m.form_suggest_degree({ entry }),
  graduation: (entry) => m.form_suggest_graduation({ entry }),
};

type ChecklistLine = CompletenessItem & { text: string };

function checklistLines(
  values: unknown,
  addedSections: Settings["addedSections"],
  step: SectionStepId,
): ChecklistLine[] {
  return completeness(values, addedSections)
    .items.filter((item) => item.step === step)
    .map((item) => {
      const entry = entryRef(item.path);
      const title = entry
        ? ENTRY_TITLES[entry.key](entryAt(values, entry))
        : "";
      return Object.assign({}, item, { text: ITEM_TEXT[item.kind](title) });
    });
}

function sameLines(
  a: readonly ChecklistLine[],
  b: readonly ChecklistLine[],
): boolean {
  return (
    sameItems(a, b) &&
    a.every((line, position) => line.text === b[position]?.text)
  );
}

export function StepChecklist({
  store,
  step,
  addedSections,
}: {
  store: ResumeForm["store"];
  step: SectionStepId;
  addedSections: Settings["addedSections"];
}) {
  const lines = useStore(
    store,
    (state) => checklistLines(state.values, addedSections, step),
    sameLines,
  );
  const revealers = use(EntryRevealContext);
  if (lines.length === 0) {
    return null;
  }

  function focusLine(line: ChecklistLine, event: MouseEvent<HTMLElement>) {
    const entry = entryRef(line.path);
    const reveal = entry ? revealers?.get(entry.key) : undefined;
    if (entry && reveal) {
      flushSync(() => reveal(entry.index));
    }
    const section = event.currentTarget.closest("[data-step-section]");
    const target = section ? focusTarget(section, line) : null;
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  }

  return (
    <div className="rounded-xl border bg-muted/40 p-3 text-sm">
      <ul
        aria-label={m.form_suggestions_label()}
        className="flex flex-col gap-1.5"
      >
        {lines.map((line) => (
          <li key={line.kind} className="flex items-center gap-2">
            <span className="flex w-12 shrink-0">
              {line.done ? (
                <CheckIcon
                  aria-hidden
                  className="ml-1 size-4 text-muted-foreground"
                />
              ) : (
                <GainChip points={line.points} />
              )}
            </span>
            <button
              type="button"
              className={cn(
                "rounded-sm text-left underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50",
                line.done && "text-muted-foreground line-through",
              )}
              onClick={(event) => focusLine(line, event)}
            >
              {line.text}
              {line.done ? (
                <span className="sr-only">{` (${m.form_completeness_done()})`}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
