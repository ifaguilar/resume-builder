import { evaluate, useSelector } from "@tanstack/react-form";
import { ArrowRightIcon } from "lucide-react";
import { useId } from "react";

import { completeness } from "#/features/resume-form/completeness";
import type { CompletenessItem } from "#/features/resume-form/completeness";
import {
  missingBySection,
  missingText,
} from "#/features/resume-form/missing-by-section";
import type { StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

export function StillMissing({
  store,
  addedSections,
  steps,
  title,
  onOpen,
}: {
  store: ResumeForm["store"];
  addedSections: Settings["addedSections"];
  steps: readonly StepId[];
  title: (step: StepId) => string;
  onOpen: (item: CompletenessItem) => void;
}) {
  const titleId = useId();
  const sections = useSelector(
    store,
    (state) =>
      missingBySection(completeness(state.values, addedSections).items, steps),
    { compare: evaluate },
  );
  const count = sections.reduce((sum, { kinds }) => sum + kinds.length, 0);
  if (count === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby={titleId}
      className="overflow-hidden rounded-2xl border bg-card shadow-sm"
    >
      <h3
        id={titleId}
        className="flex items-center gap-2.5 border-b bg-selected px-4 py-3.5 font-semibold"
      >
        <span className="flex h-6 min-w-6 items-center justify-center rounded-md bg-main px-1.5 text-sm text-white tabular-nums">
          {count}
        </span>
        {m.form_missing_title({ count })}
      </h3>
      <ul className="flex flex-col divide-y">
        {sections.map(({ step, first, kinds }) => (
          <li key={step}>
            <button
              type="button"
              className="group flex w-full items-center gap-3 px-4 py-3 text-left text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
              onClick={() => onOpen(first)}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="font-semibold wrap-break-word">
                  {title(step)}
                </span>
                <span className="text-pretty text-muted-foreground">
                  {missingText(kinds)}
                </span>
              </span>
              <ArrowRightIcon
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
