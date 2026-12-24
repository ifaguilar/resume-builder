import { cn } from "cn";

import { formatGain } from "#/features/resume-form/completeness-format";
import { m } from "#/paraglide/messages.js";

export function GainChip({
  points,
  className,
}: {
  points: number;
  className?: string;
}) {
  const gain = formatGain(points);
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-md bg-success/10 px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-success tabular-nums group-focus/dropdown-menu-item:bg-accent-foreground/10",
        className,
      )}
    >
      <span aria-hidden>{gain}</span>
      <span className="sr-only">{m.form_completeness_gain({ gain })}</span>
    </span>
  );
}
