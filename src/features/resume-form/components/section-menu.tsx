import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import { Fragment } from "react";

import { WarningCount } from "#/features/resume-form/components/warning-count";
import { STEP_ICONS } from "#/features/resume-form/step-icons";
import type { StepStatuses } from "#/features/resume-form/step-status";
import { FINISH_STEP } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";

export type SectionMenuProps = {
  steps: readonly StepId[];
  title: (step: StepId) => string;
  active: StepId;
  statuses: StepStatuses;
  onSelect: (step: StepId) => void;
};

export function SectionMenu({
  steps,
  title,
  active,
  statuses,
  onSelect,
}: SectionMenuProps) {
  const warnings = steps.reduce(
    (sum, step) => sum + statuses[step].warnings,
    0,
  );

  return (
    <h2 className="-ml-2 min-w-0">
      <DropdownMenu>
        <DropdownMenuTrigger
          data-slot="section-menu"
          className="group flex h-10 w-full items-center gap-2 rounded-lg px-2 text-2xl font-semibold tracking-tight outline-none hover:bg-foreground/8 focus-visible:ring-3 focus-visible:ring-ring/50 aria-expanded:bg-foreground/8"
        >
          <span className="truncate">{title(active)}</span>
          <ChevronDownIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
          />
          {warnings > 0 ? <WarningCount count={warnings} /> : null}
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-max max-w-(--available-width) min-w-76">
          {steps.map((step) => {
            const StepIcon = STEP_ICONS[step];
            const current = step === active;
            const status = statuses[step];
            return (
              <Fragment key={step}>
                {step === FINISH_STEP ? <DropdownMenuSeparator /> : null}
                <DropdownMenuItem
                  aria-current={current ? "step" : undefined}
                  className={cn(current && "bg-selected")}
                  onClick={() => onSelect(step)}
                >
                  <StepIcon
                    aria-hidden
                    className={
                      current ? "text-primary" : "text-muted-foreground"
                    }
                  />
                  <span className="min-w-0 flex-1 truncate">{title(step)}</span>
                  {status.warnings > 0 ? (
                    <WarningCount count={status.warnings} />
                  ) : null}
                  {status.missing > 0 ? (
                    <span className="text-xs font-medium whitespace-nowrap text-muted-foreground">
                      {m.form_missing_count({ count: status.missing })}
                    </span>
                  ) : null}
                </DropdownMenuItem>
              </Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </h2>
  );
}
