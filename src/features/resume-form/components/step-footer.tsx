import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { STEP_TEXT } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";

export function StepFooter({
  steps,
  active,
  onSelect,
}: {
  steps: readonly StepId[];
  active: StepId;
  onSelect: (step: StepId) => void;
}) {
  const index = steps.indexOf(active);
  const previous = steps[index - 1];
  const next = steps[index + 1];

  return (
    <footer className="flex items-center gap-2 border-t bg-background px-3 py-2 @lg/form:px-6">
      {previous === undefined ? null : (
        // In a narrow panel "Back" gives its room to the next step's name,
        // which runs long in French and Spanish.
        <IconTooltip
          label={m.form_step_back_to({ step: STEP_TEXT[previous].title() })}
        >
          <Button
            variant="ghost"
            className="-ml-2.5"
            onClick={() => onSelect(previous)}
          >
            <ChevronLeftIcon aria-hidden data-icon="inline-start" />
            <span className="hidden @md/form:inline">{m.form_step_back()}</span>
          </Button>
        </IconTooltip>
      )}
      {next === undefined ? null : (
        <Button className="ml-auto min-w-0" onClick={() => onSelect(next)}>
          <span className="grid min-w-0">
            {steps.slice(1).map((step) => (
              <span
                key={step}
                aria-hidden={step === next ? undefined : true}
                className={cn(
                  "col-start-1 row-start-1 truncate text-center",
                  step !== next && "invisible",
                )}
              >
                {m.form_step_next({ step: STEP_TEXT[step].title() })}
              </span>
            ))}
          </span>
          <ChevronRightIcon aria-hidden data-icon="inline-end" />
        </Button>
      )}
    </footer>
  );
}
