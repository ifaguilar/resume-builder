import {
  DATE_RANGE_YEARS,
  WARNING_MESSAGES,
} from "#/features/resume/constants";
import { fieldPattern } from "#/features/resume/field-pattern";
import {
  compareDates,
  isRealCalendarDate,
  parsePartialDate,
} from "#/features/resume/partial-date";
import type { PartialDate } from "#/features/resume/partial-date";
import type {
  Certificate,
  EducationEntry,
  Project,
  Resume,
  WorkEntry,
} from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/resume-warning";
import { textValue } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

type RangeKey = keyof (WorkEntry | EducationEntry | Project) &
  ("startDate" | "endDate");
type DateKey = RangeKey | (keyof Certificate & ("date" | "expiryDate"));

const START_KEY = "startDate" satisfies DateKey;
const END_KEY = "endDate" satisfies DateKey;
const DATE_EARNED_KEY = "date" satisfies DateKey;
const EXPIRY_KEY = "expiryDate" satisfies DateKey;

type DateRange = { start: DateKey; end: DateKey; message: () => string };

const PERIOD: DateRange = {
  start: START_KEY,
  end: END_KEY,
  message: WARNING_MESSAGES.endBeforeStart,
};

const DATE_RULES: readonly {
  section: keyof Resume;
  pastOnly: readonly DateKey[];
  range: DateRange;
}[] = [
  { section: "work", pastOnly: [START_KEY, END_KEY], range: PERIOD },
  { section: "education", pastOnly: [START_KEY], range: PERIOD },
  { section: "projects", pastOnly: [START_KEY, END_KEY], range: PERIOD },
  {
    section: "certificates",
    pastOnly: [DATE_EARNED_KEY],
    range: {
      start: DATE_EARNED_KEY,
      end: EXPIRY_KEY,
      message: WARNING_MESSAGES.expiryBeforeDate,
    },
  },
];

function dateAt(entry: Record<string, unknown>, key: DateKey) {
  const value = textValue(entry[key]);
  return isRealCalendarDate(value) ? parsePartialDate(value) : undefined;
}

export function isFutureDate(
  date: PartialDate,
  today: Temporal.PlainDate,
): boolean {
  const thisMonth = { year: today.year, month: today.month };
  return compareDates({ year: date.year, month: date.month }, thisMonth) > 0;
}

export function dateYearBounds(today: Temporal.PlainDate): {
  min: number;
  max: number;
} {
  return {
    min: today.year - DATE_RANGE_YEARS,
    max: today.year + DATE_RANGE_YEARS,
  };
}

export const PAST_ONLY_DATE_FIELDS: ReadonlySet<string> = new Set(
  DATE_RULES.flatMap(({ section, pastOnly }) =>
    pastOnly.map((key) => fieldPattern([section, 0, key])),
  ),
);

function outOfRangeMessage(
  date: PartialDate,
  today: Temporal.PlainDate,
): string | undefined {
  const { min, max } = dateYearBounds(today);
  if (date.year < min) {
    return WARNING_MESSAGES.dateTooOld();
  }
  if (date.year > max) {
    return WARNING_MESSAGES.dateTooFar();
  }
  return undefined;
}

export function dateWarnings(
  input: unknown,
  today: Temporal.PlainDate,
): ResumeWarning[] {
  if (!isRecord(input)) {
    return [];
  }
  const warnings: ResumeWarning[] = [];

  for (const { section, pastOnly, range } of DATE_RULES) {
    const entries = input[section];
    if (!Array.isArray(entries)) {
      continue;
    }

    entries.forEach((entry: unknown, index) => {
      if (!isRecord(entry)) {
        return;
      }
      const start = dateAt(entry, range.start);
      const end = dateAt(entry, range.end);
      let isInRange = true;

      for (const [key, date] of [
        [range.start, start],
        [range.end, end],
      ] as const) {
        if (!date) {
          continue;
        }
        const rangeMessage = outOfRangeMessage(date, today);
        if (rangeMessage) {
          isInRange = false;
          warnings.push({ path: [section, index, key], message: rangeMessage });
        } else if (pastOnly.includes(key) && isFutureDate(date, today)) {
          warnings.push({
            path: [section, index, key],
            message: WARNING_MESSAGES.futureDate(),
          });
        }
      }

      if (isInRange && start && end && compareDates(end, start) < 0) {
        warnings.push({
          path: [section, index, range.end],
          message: range.message(),
        });
      }
    });
  }
  return warnings;
}
