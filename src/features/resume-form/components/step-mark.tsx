import { CheckIcon, TriangleAlertIcon } from "lucide-react";

import type { StepStatus } from "#/features/resume-form/step-status";
import { m } from "#/paraglide/messages.js";

export function WarningCount({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
      <TriangleAlertIcon aria-hidden className="size-3.5" />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{m.form_warning_count({ count })}</span>
    </span>
  );
}

export function StepMark({ status }: { status: StepStatus }) {
  if (status.warnings > 0) {
    return <WarningCount count={status.warnings} />;
  }
  if (status.complete) {
    return (
      <span className="inline-flex text-muted-foreground">
        <CheckIcon aria-hidden className="size-4" />
        <span className="sr-only">{m.form_step_complete()}</span>
      </span>
    );
  }
  return null;
}
