import { Meter } from "@base-ui/react/meter";
import { useSelector } from "@tanstack/react-form";

import { completeness } from "#/features/resume-form/completeness";
import { PERCENT_SCALE } from "#/features/resume-form/constants";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";

export function CompletenessMeter({
  store,
  addedSections,
}: {
  store: ResumeForm["store"];
  addedSections: Settings["addedSections"];
}) {
  const percent = useSelector(
    store,
    (state) => completeness(state.values, addedSections).percent,
  );

  return (
    <Meter.Root
      data-slot="completeness"
      value={percent}
      max={PERCENT_SCALE}
      locale={getLocale()}
      className="border-b px-3 py-2 text-sm @lg/form:px-6"
    >
      <div className="flex items-center justify-between gap-3">
        <Meter.Label className="text-muted-foreground">
          {m.form_completeness_label()}
        </Meter.Label>
        <Meter.Value className="font-semibold tabular-nums" />
      </div>
      <Meter.Track className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <Meter.Indicator className="rounded-full bg-success transition-all duration-300 motion-reduce:transition-none" />
      </Meter.Track>
    </Meter.Root>
  );
}
