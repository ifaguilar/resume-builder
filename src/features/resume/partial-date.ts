import {
  DATE_PART_SEPARATOR,
  FULL_DATE_PATTERN,
  PARTIAL_DATE_PATTERN,
} from "#/features/resume/constants";
import { textValue } from "#/features/resume/stored-value";

export type PartialDate = { year: number; month?: number; day?: number };

export function isRealCalendarDate(value: string): boolean {
  const match = FULL_DATE_PATTERN.exec(value);
  if (!match) {
    return true;
  }
  const [, year, month, day] = match.map(Number);
  if (year === undefined || month === undefined || day === undefined) {
    return true;
  }
  try {
    Temporal.PlainDate.from({ year, month, day }, { overflow: "reject" });
    return true;
  } catch (error) {
    if (error instanceof RangeError) {
      return false;
    }
    throw error;
  }
}

export function parsePartialDate(value: unknown): PartialDate | undefined {
  const text = textValue(value);
  if (!PARTIAL_DATE_PATTERN.test(text)) {
    return undefined;
  }
  const [year, month, day] = text.split(DATE_PART_SEPARATOR).map(Number);
  if (year === undefined) {
    return undefined;
  }
  return { year, month, day };
}

export function compareDates(a: PartialDate, b: PartialDate): number {
  if (a.month === undefined || b.month === undefined) {
    return Math.sign(a.year - b.year);
  }
  if (a.day === undefined || b.day === undefined) {
    return Temporal.PlainYearMonth.compare(
      { year: a.year, month: a.month },
      { year: b.year, month: b.month },
    );
  }
  return Temporal.PlainDate.compare(
    { year: a.year, month: a.month, day: a.day },
    { year: b.year, month: b.month, day: b.day },
  );
}
