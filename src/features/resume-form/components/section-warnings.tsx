import { useSelector } from "@tanstack/react-form";
import { TriangleAlertIcon } from "lucide-react";

import type { SectionStepId } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import {
  sameWarnings,
  stepWarnings,
} from "#/features/resume-form/warning-index";

type SectionWarningsProps = {
  store: ResumeForm["store"];
  step: SectionStepId;
};

export function SectionWarnings({ store, step }: SectionWarningsProps) {
  const warnings = useSelector(
    store,
    (state) => stepWarnings(state.errorMap.onChange, step).section,
    { compare: sameWarnings },
  );
  if (warnings.length === 0) {
    return null;
  }

  return (
    <div className="flex gap-2 rounded-xl border border-warning/30 bg-warning/5 p-3 text-sm">
      <TriangleAlertIcon className="mt-0.5 size-4 shrink-0 text-warning" />
      <ul className="flex flex-col gap-1">
        {warnings.map((warning) => {
          const name = toFieldName(warning.path);
          return (
            <li key={`${name}:${warning.message}`}>
              <code className="font-mono text-xs">{name}</code>:{" "}
              {warning.message}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
