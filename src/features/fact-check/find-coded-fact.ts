import {
  COUNTRY_ALIASES,
  SHORT_WORD_LENGTH,
} from "#/features/fact-check/constants";
import { findName } from "#/features/fact-check/find-text-fact";
import type { Finding } from "#/features/fact-check/find-text-fact";
import { findText } from "#/features/fact-check/source-text";
import type { SourceText } from "#/features/fact-check/source-text";
import { CV_LANGUAGES, CV_WORDS } from "#/features/languages/constants";
import { countryName } from "#/features/languages/countries";
import {
  CAREER_BREAK_TYPE,
  EMPLOYMENT_TYPES,
} from "#/features/resume/constants";
import { parsePartialDate } from "#/features/resume/partial-date";

const MISSING: Finding = { reason: "missing", matches: [] };

const PHONE = /\+?\(?\d[\d ()./\u2010-\u2015-]{5,}\d/g;
const NOT_DIGIT = /\D/g;
const TRUNK_ZERO = "(0)";
const INTERNATIONAL = /^\s*(?:\+|00)/;
const LEADING_ZEROS = /^0+/;
const LONGEST_COUNTRY_PREFIX = 3;

const COUNTRY_CODE = /^[A-Z]{2}$/;

export function findDate(source: SourceText, value: string): Finding {
  const wanted = parsePartialDate(value);
  if (!wanted) {
    return MISSING;
  }
  const { month } = wanted;
  const sameYear = source.dates.filter(({ year }) => year === wanted.year);
  const matches = sameYear.filter(
    ({ months }) => month === undefined || months.includes(month),
  );
  if (matches.length > 0) {
    return { matches };
  }
  const yearOnly = sameYear.filter(({ months }) => months.length === 0);
  return yearOnly.length > 0 ? { reason: "month", matches: yearOnly } : MISSING;
}

type Phone = { digits: string; international: boolean };

function readPhone(text: string): Phone {
  const international = INTERNATIONAL.test(text);
  const digits = text.replace(TRUNK_ZERO, "").replace(NOT_DIGIT, "");
  return {
    international,
    digits: international ? digits.replace(LEADING_ZEROS, "") : digits,
  };
}

function comparePhones(
  value: Phone,
  source: Phone,
): "same" | "prefix" | "shortened" | undefined {
  if (
    value.digits === source.digits &&
    (source.international || !value.international)
  ) {
    return "same";
  }
  const [longer, shorter, difference] =
    value.digits.length > source.digits.length
      ? ([value, source, "prefix"] as const)
      : ([source, value, "shortened"] as const);
  const national = shorter.digits.replace(LEADING_ZEROS, "");
  return longer.international &&
    longer.digits.endsWith(national) &&
    longer.digits.length - national.length <= LONGEST_COUNTRY_PREFIX
    ? difference
    : undefined;
}

export function findPhone(source: SourceText, value: string): Finding {
  const wanted = readPhone(value);
  const compared = [...source.text.matchAll(PHONE)].map((match) => ({
    from: match.index,
    to: match.index + match[0].length,
    result: comparePhones(wanted, readPhone(match[0])),
  }));
  for (const result of ["same", "prefix", "shortened"] as const) {
    const matches = compared.filter((match) => match.result === result);
    if (matches.length > 0) {
      return result === "same" ? { matches } : { reason: result, matches };
    }
  }
  return MISSING;
}

export function findCountry(source: SourceText, value: string): Finding {
  if (!COUNTRY_CODE.test(value)) {
    return findName(source, value);
  }
  const names = new Set([
    ...CV_LANGUAGES.flatMap((language) => [
      countryName(value, language),
      new Intl.DisplayNames(language, { type: "region", style: "short" }).of(
        value,
      ) ?? value,
    ]),
    ...(COUNTRY_ALIASES[value] ?? []),
  ]);
  const matches = [...names]
    .filter((name) => name !== value || value === "US")
    .flatMap((name) =>
      findText(source, name, name.length <= SHORT_WORD_LENGTH),
    );
  return matches.length > 0 ? { matches } : MISSING;
}

export function findJobType(source: SourceText, value: string): Finding {
  const type = EMPLOYMENT_TYPES.find((item) => item === value);
  const names = CV_LANGUAGES.map((language) => {
    const words = CV_WORDS[language];
    if (value === CAREER_BREAK_TYPE) {
      return words.careerBreak;
    }
    return type === undefined ? value : words.employmentTypes[type];
  });
  const matches = names.flatMap((name) => findText(source, name));
  return matches.length > 0 ? { matches } : MISSING;
}
