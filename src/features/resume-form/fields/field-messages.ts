import { joinIds } from "#/features/rich-text/join-ids";

export function descriptionIdOf(fieldId: string): string {
  return `${fieldId}-description`;
}

export function warningsIdOf(fieldId: string): string {
  return `${fieldId}-warnings`;
}

export function describedBy(
  fieldId: string,
  {
    description,
    warnings,
  }: { description?: string; warnings: readonly unknown[] },
): string | undefined {
  return (
    joinIds(
      description && descriptionIdOf(fieldId),
      warnings.length > 0 && warningsIdOf(fieldId),
    ) || undefined
  );
}
