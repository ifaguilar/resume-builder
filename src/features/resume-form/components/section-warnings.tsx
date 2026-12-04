import { useStore } from "@tanstack/react-form";
import { TriangleAlertIcon } from "lucide-react";

import { useFormWarnings } from "#/features/resume-form/components/use-form-warnings";
import type { StepId } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { hasInput, stepOf } from "#/features/resume-form/warning-paths";

type SectionWarningsProps = {
  store: ResumeForm["store"];
  step: StepId;
};

export function SectionWarnings({ store, step }: SectionWarningsProps) {
  const resume = useStore(store, (state) => state.values);
  const warnings = useFormWarnings(store).filter(
    (warning) => stepOf(warning) === step && !hasInput(warning, resume),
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
