import {
  EXTRA_MONTH_NAMES,
  PRESENT_WORDS,
  RANGE_WORDS,
  SINCE_WORDS,
} from "#/features/fact-check/constants";
import { CV_LANGUAGES } from "#/features/languages/constants";

export type DateRole = "start" | "end";
export type SourceDate = {
  from: number;
  to: number;
  year: number;
  months: number[];
  role?: DateRole;
};

const MONTHS_IN_YEAR = 12;
const YEAR_DIGITS = 4;
const SAMPLE_YEAR = 2020;
const CENTURY = "20";
const LONGEST_SINCE_WORD = 10;
const LETTERS = /\p{L}+/u;
const ACCENTED = /[\u00c0-\u024f]/g;
const YEAR = String.raw`(?:19|20)\d\d`;
const NOT_IN_NUMBER = String.raw`(?<![\d.,/])`;
const NUMBER_ENDS = String.raw`(?!\d|[.,]\d)`;
const RANGE = String.raw`\s*(?:\p{Pd}|(?:${RANGE_WORDS})(?=\s))\s*`;
const BETWEEN = new RegExp(`^${RANGE}$`, "iu");
const OPEN_ENDED = new RegExp(
  String.raw`^${RANGE}(?:${PRESENT_WORDS})(?!\p{L})`,
  "iu",
);
const SINCE = new RegExp(String.raw`(?<!\p{L})(?:${SINCE_WORDS})\s+$`, "iu");

let monthNumbers: Map<string, number> | undefined;
let datePatterns: RegExp[] | undefined;

function plain(text: string): string {
  return text.replace(ACCENTED, (letter) => letter.normalize("NFD").charAt(0));
}

function monthKey(name: string): string {
  return plain(name).toLowerCase();
}

function readMonthNumbers(): Map<string, number> {
  const months = new Map(Object.entries(EXTRA_MONTH_NAMES));
  for (const language of CV_LANGUAGES) {
    for (const style of ["long", "short"] as const) {
      for (let month = 1; month <= MONTHS_IN_YEAR; month++) {
        const date = Temporal.PlainDate.from({
          year: SAMPLE_YEAR,
          month,
          day: 1,
        });
        for (const year of [undefined, "numeric"] as const) {
          const text = date.toLocaleString(language, { month: style, year });
          const name = LETTERS.exec(text)?.[0];
          if (name !== undefined) {
            months.set(monthKey(name), month);
          }
        }
      }
    }
  }
  return months;
}

function buildPatterns(months: Map<string, number>): RegExp[] {
  const names = [...months.keys()]
    .toSorted((a, b) => b.length - a.length)
    .join("|");
  const name = String.raw`(?<!\p{L})(?<name>${names})\.?`;
  const joiner = String.raw`\s*(?:de\s+|del\s+)?`;
  return [
    String.raw`${name}${joiner}(?:\d{1,2}(?:st|nd|rd|th)?,?\s+)?(?:(?<year>${YEAR})|['’](?<short>\d\d))(?!\d)`,
    String.raw`${name}(?=${RANGE}(?:${names})\.?${joiner}(?<year>${YEAR})(?!\d))`,
    String.raw`(?<!\d[./]?)(?<year>${YEAR})[-/.](?<month>0[1-9]|1[0-2])(?!\d)`,
    String.raw`(?:(?<![\d./-])|(?<=${YEAR}-))(?:(?<other>\d{1,2})[/.-])?(?<month>\d{1,2})[/.-](?<year>${YEAR})(?!\d)`,
    `${NOT_IN_NUMBER}(?<year>${YEAR})${NUMBER_ENDS}`,
    String.raw`(?<=(?<!\d)${YEAR}\s?[\p{Pd}/]\s?)(?<short>\d\d)(?!\d)`,
  ].map((pattern) => new RegExp(pattern, "giu"));
}

function monthsOf(
  groups: Record<string, string | undefined>,
  numbers: Map<string, number>,
): number[] {
  const named =
    groups.name === undefined ? undefined : numbers.get(monthKey(groups.name));
  if (named !== undefined) {
    return [named];
  }
  return [groups.month, groups.other]
    .map(Number)
    .filter((month) => month >= 1 && month <= MONTHS_IN_YEAR);
}

function roleOf(
  text: string,
  date: SourceDate,
  before: SourceDate | undefined,
  after: SourceDate | undefined,
): DateRole | undefined {
  if (before && BETWEEN.test(text.slice(before.to, date.from))) {
    return "end";
  }
  if (after && BETWEEN.test(text.slice(date.to, after.from))) {
    return "start";
  }
  return OPEN_ENDED.test(text.slice(date.to)) ||
    SINCE.test(
      text.slice(Math.max(0, date.from - LONGEST_SINCE_WORD), date.from),
    )
    ? "start"
    : undefined;
}

export function readDates(source: string): SourceDate[] {
  monthNumbers ??= readMonthNumbers();
  datePatterns ??= buildPatterns(monthNumbers);
  const text = plain(source);
  const dates: SourceDate[] = [];
  for (const pattern of datePatterns) {
    for (const match of text.matchAll(pattern)) {
      const from = match.index;
      const to = from + match[0].length;
      if (dates.some((date) => from < date.to && to > date.from)) {
        continue;
      }
      const groups = match.groups ?? {};
      const year = groups.year ?? `${CENTURY}${groups.short ?? ""}`;
      if (year.length === YEAR_DIGITS) {
        dates.push({
          from,
          to,
          year: Number(year),
          months: monthsOf(groups, monthNumbers),
        });
      }
    }
  }
  const ordered = dates.toSorted((a, b) => a.from - b.from);
  ordered.forEach((date, index) => {
    date.role = roleOf(text, date, ordered[index - 1], ordered[index + 1]);
  });
  return ordered;
}
