import { toFieldName } from "#/features/resume-form/to-field-name";
import { indexWarnings } from "#/features/resume-form/warning-index";
import type { WarningIndex } from "#/features/resume-form/warning-index";
import { validateResume } from "#/features/resume/validate-resume";

export type FieldWarning = { message: string };

export type ResumeWarnings = {
  form: WarningIndex;
  fields: Record<string, FieldWarning[]>;
};

export function isFieldWarning(value: unknown): value is FieldWarning {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  );
}

export function resumeWarningsValidator({
  value,
}: {
  value: unknown;
}): ResumeWarnings | undefined {
  const { warnings } = validateResume(value);
  if (warnings.length === 0) {
    return undefined;
  }

  const fields: Record<string, FieldWarning[]> = {};
  for (const warning of warnings) {
    const name = toFieldName(warning.path);
    fields[name] = [...(fields[name] ?? []), { message: warning.message }];
  }
  return { form: indexWarnings(warnings, value), fields };
}
