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
    <div
      data-slot="completeness"
      className="border-b px-3 py-2 text-sm @lg/form:px-6"
    >
      <div aria-hidden className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{text}</span>
      </div>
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
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-success transition-all duration-300 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
