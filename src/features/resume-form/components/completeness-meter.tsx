import { useStore } from "@tanstack/react-form";

import { completeness } from "#/features/resume-form/completeness";
import { formatPercent } from "#/features/resume-form/completeness-format";
import { PERCENT_SCALE } from "#/features/resume-form/constants";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

export function CompletenessMeter({
  store,
  addedSections,
}: {
  store: ResumeForm["store"];
  addedSections: Settings["addedSections"];
}) {
  const percent = useStore(
    store,
    (state) => completeness(state.values, addedSections).percent,
  );
  const label = m.form_completeness_label();
  const text = formatPercent(percent);
  return (
    <div className="flex items-center gap-3 border-b px-3 py-2 text-sm @lg/form:px-6">
      <span aria-hidden className="shrink-0 text-muted-foreground">
        {label}
      </span>
      <meter
        aria-label={label}
        aria-valuetext={text}
        min={0}
        max={PERCENT_SCALE}
        value={percent}
        className="sr-only"
      />
      <div
        aria-hidden
        className="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-success transition-all duration-300 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span
        aria-hidden
        className="w-12 shrink-0 text-right font-semibold tabular-nums"
      >
        {text}
      </span>
    </div>
  );
}
