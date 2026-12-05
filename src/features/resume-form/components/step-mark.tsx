import { TriangleAlertIcon } from "lucide-react";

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

export function SuggestionCount({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
      <span aria-hidden className="size-1.5 rounded-full bg-muted-foreground" />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{m.form_suggestion_count({ count })}</span>
    </span>
  );
}

export function StepMark({ status }: { status: StepStatus }) {
  if (status.warnings > 0) {
    return <WarningCount count={status.warnings} />;
  }
  if (status.suggestions > 0) {
    return <SuggestionCount count={status.suggestions} />;
  }
  return null;
}
