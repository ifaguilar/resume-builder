import { cn } from "cn";
import type { ReactNode } from "react";

import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function SectionFooter({
  steps,
  title,
  active,
  onSelect,
  last,
  className,
}: {
  steps: readonly StepId[];
  title: (step: StepId) => string;
  active: StepId;
  onSelect: (step: StepId) => void;
  last: ReactNode;
  className: string;
}) {
  const index = steps.indexOf(active);
  const previous = steps[index - 1];
  const next = steps[index + 1];

  return (
    <nav
      aria-label={m.form_steps_label()}
      className={cn("flex items-center justify-between gap-3", className)}
    >
      {previous === undefined ? (
        <span />
      ) : (
        <Button
          variant="ghost"
          aria-label={m.form_step_back_to({ step: title(previous) })}
          className="-ml-3 shrink-0"
          onClick={() => onSelect(previous)}
        >
          {m.form_step_back()}
        </Button>
      )}
      {next === undefined ? (
        last
      ) : (
        <Button className="min-w-0 shrink" onClick={() => onSelect(next)}>
          <span className="truncate">
            {m.form_step_next({ step: title(next) })}
          </span>
        </Button>
      )}
    </nav>
  );
}
