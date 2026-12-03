import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";

import {
  StepMark,
  WarningCount,
} from "#/features/resume-form/components/step-mark";
import type { StepStatuses } from "#/features/resume-form/step-status";
import { ADD_SECTION_STEP, STEP_TEXT } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";

export function StepSelector({
  steps,
  active,
  statuses,
  onSelect,
}: {
  steps: readonly StepId[];
  active: StepId;
  statuses: StepStatuses;
  onSelect: (step: StepId) => void;
}) {
  const current = steps.indexOf(active) + 1;
  const total = steps.length;
  const name = STEP_TEXT[active].title();
  const warnings = steps.reduce(
    (sum, step) => sum + statuses[step].warnings,
    0,
  );

  return (
    <nav
      aria-label={m.form_steps_label()}
      className="border-b px-3 py-2 @lg/form:px-6"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="outline" className="w-full justify-between" />
          }
        >
          <span className="flex min-w-0 items-center gap-2">
            <span aria-hidden className="text-muted-foreground tabular-nums">
              {m.form_step_count({ current, total })}
            </span>
            <span aria-hidden className="truncate font-semibold">
              {name}
            </span>
            <span className="sr-only">
              {m.form_step_position({ current, total, step: name })}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {warnings > 0 ? <WarningCount count={warnings} /> : null}
            <ChevronDownIcon aria-hidden />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {steps.map((step, index) => (
            <DropdownMenuItem
              key={step}
              aria-current={step === active ? "step" : undefined}
              className={cn(step === active && "font-semibold")}
              onClick={() => onSelect(step)}
            >
              <span
                aria-hidden
                className="w-4 text-muted-foreground tabular-nums"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 truncate">
                {STEP_TEXT[step].title()}
              </span>
              {step === ADD_SECTION_STEP ? (
                <Badge variant="outline">{m.form_optional()}</Badge>
              ) : null}
              <StepMark status={statuses[step]} />
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
