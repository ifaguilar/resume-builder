import { TriangleAlertIcon } from "lucide-react";

import { m } from "#/paraglide/messages.js";

export function WarningCount({ count }: { count: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 dark:text-warning">
      <TriangleAlertIcon aria-hidden className="size-3.5" />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{m.form_warning_count({ count })}</span>
    </span>
  );
}
