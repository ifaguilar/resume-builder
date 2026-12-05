import { cn } from "cn";
import { ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import {
  CompleteMark,
  StepMark,
  SuggestionCount,
  WarningCount,
} from "#/features/resume-form/components/step-mark";
import type { StepStatuses } from "#/features/resume-form/step-status";
import { ADD_SECTION_STEP, STEP_TEXT } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";

function StepButton({
  target,
  word,
  label,
  onSelect,
  ...props
}: {
  target: StepId | undefined;
  word: string;
  label: (step: string) => string;
  onSelect: (step: StepId) => void;
} & Omit<ComponentProps<typeof Button>, "onSelect">) {
  if (target === undefined) {
    return <Button {...props} disabled aria-label={word} />;
  }
  return (
    <IconTooltip label={label(STEP_TEXT[target].title())}>
      <Button {...props} onClick={() => onSelect(target)} />
    </IconTooltip>
  );
}

export function StepNav({
  steps,
  active,
  statuses,
  finish,
  onSelect,
}: {
  steps: readonly StepId[];
  active: StepId;
  statuses: StepStatuses;
  finish: ReactNode;
  onSelect: (step: StepId) => void;
}) {
  const index = steps.indexOf(active);
  const current = index + 1;
  const total = steps.length;
  const name = STEP_TEXT[active].title();
  const sumOf = (key: "warnings" | "suggestions") =>
    steps.reduce((sum, step) => sum + statuses[step][key], 0);
  const warnings = sumOf("warnings");
  const suggestions = sumOf("suggestions");
  const allComplete = steps.every(
    (step) => step === ADD_SECTION_STEP || statuses[step].complete,
  );

  return (
    <nav
      aria-label={m.form_steps_label()}
      className="flex items-center gap-2 border-t bg-background px-3 py-2 @lg/form:px-6"
    >
      <StepButton
        target={steps[index - 1]}
        word={m.form_step_back()}
        label={(step) => m.form_step_back_to({ step })}
        onSelect={onSelect}
        variant="ghost"
        className="-ml-2.5 shrink-0"
      >
        <ChevronLeftIcon aria-hidden data-icon="inline-start" />
        <span className="hidden @md/form:inline">{m.form_step_back()}</span>
      </StepButton>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              className="min-w-0 flex-1 justify-between"
            />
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
            {warnings > 0 ? (
              <WarningCount count={warnings} />
            ) : suggestions > 0 ? (
              <SuggestionCount count={suggestions} />
            ) : allComplete ? (
              <CompleteMark label={m.form_steps_complete()} />
            ) : null}
            <ChevronUpIcon aria-hidden />
          </span>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="center">
          {steps.map((step, stepIndex) => (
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
                {stepIndex + 1}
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
      {steps[index + 1] === undefined ? (
        finish
      ) : (
        <StepButton
          target={steps[index + 1]}
          word={m.form_step_next_short()}
          label={(step) => m.form_step_next({ step })}
          onSelect={onSelect}
          className="shrink-0"
        >
          <span className="hidden @md/form:inline">
            {m.form_step_next_short()}
          </span>
          <ChevronRightIcon aria-hidden data-icon="inline-end" />
        </StepButton>
      )}
    </nav>
  );
}
