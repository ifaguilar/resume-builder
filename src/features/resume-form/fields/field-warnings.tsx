import type { FieldWarning } from "#/features/resume-form/resume-warnings-validator";
import { FieldError } from "#/shared/components/ui/field";

export function FieldWarnings({
  id,
  warnings,
}: {
  id?: string;
  warnings: FieldWarning[];
}) {
  return <FieldError id={id} errors={warnings} className="text-warning" />;
}
