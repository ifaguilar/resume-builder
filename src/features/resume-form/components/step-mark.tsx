import { TriangleAlertIcon } from "lucide-react";

import { GainChip } from "#/features/resume-form/components/gain-chip";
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
  if (status.gain > 0) {
    return <GainChip points={status.gain} />;
  }
  return null;
}
