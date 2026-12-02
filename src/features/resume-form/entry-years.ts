import { YEAR_RANGE_SEPARATOR } from "#/features/resume-form/constants";
import { formatYear } from "#/features/templates/format";

// Years are enough to tell collapsed cards apart. An open end reads as the
// present, as on the CV.
export function entryYears(
  start: unknown,
  end: unknown,
  present: string,
): string {
  const from = formatYear(start);
  const to = formatYear(end);
  if (from === "") {
    return to;
  }
  return [from, to === "" ? present : to].join(YEAR_RANGE_SEPARATOR);
}
