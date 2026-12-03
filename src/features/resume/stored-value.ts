import { isRecord } from "#/shared/lib/is-record";

export function textValue(value: unknown): string {
  if (typeof value === "number") {
    return String(value);
  }
  return typeof value === "string" ? value : "";
}

export function cleanText(value: unknown): string {
  return textValue(value).trim();
}

export function listValue(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

export function entriesOf<T extends object>(
  value: readonly T[] | undefined,
): T[] {
  return listValue(value).filter((entry): entry is T => isRecord(entry));
}

export function isListOrMissing(value: unknown): boolean {
  return value === undefined || Array.isArray(value);
}

export function isBlankText(value: unknown): boolean {
  return typeof value === "string" && value.trim() === "";
}

export function isRecordOrMissing(value: unknown): boolean {
  return value === undefined || isRecord(value);
}
