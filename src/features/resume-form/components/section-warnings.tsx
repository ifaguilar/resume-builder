import { evaluate, useSelector } from "@tanstack/react-form";
import { TriangleAlertIcon } from "lucide-react";

import type { SectionStepId } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { stepWarnings } from "#/features/resume-form/warning-index";
import { warningPlace } from "#/features/resume-form/warning-place";

type SectionWarningsProps = {
  store: ResumeForm["store"];
  step: SectionStepId;
};

export function SectionWarnings({ store, step }: SectionWarningsProps) {
  const warnings = useSelector(
    store,
    (state) => stepWarnings(state.errorMap.onChange, step).section,
    { compare: evaluate },
  );
  if (warnings.length === 0) {
    return null;
  }

  return (
    <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm">
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
      <ul className="flex flex-col gap-1">
        {warnings.map((warning) => {
          const place = warningPlace(warning);
          return (
            <li key={`${toFieldName(warning.path)}:${warning.message}`}>
              {place === "" ? null : (
                <span className="font-medium">{place}: </span>
              )}
              {warning.message}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
