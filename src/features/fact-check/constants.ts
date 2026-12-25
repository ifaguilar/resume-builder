export const LINE_BREAK = "\n";
export const WIDE_GAP = "\t";
export const MINUS = "-";

export const KEPT_CHARACTER = /[\p{L}\p{N}\p{Sc}+%#&<>=~]/u;
export const DIGIT = /\p{Nd}/u;
export const LETTER = /\p{L}/u;
export const DASH = /[\p{Pd}\u2212]/u;
export const DIGIT_SEPARATOR = /[.,:/]/;
export const VISIBLE = /[^\p{M}\p{Cf}]/u;

export const RANGE_WORDS =
  "to|until|till|a|al|hasta|à|au|jusqu['’]à|jusqu['’]en|bis";
export const SINCE_WORDS = "since|from|desde|depuis|seit|ab";
export const PRESENT_WORDS =
  "present|current|now|today|ongoing|actualidad|actual|presente|hoy|aujourd['’]hui|ce jour|actuel|heute|jetzt|laufend|dato";
export const EXTRA_MONTH_NAMES: Record<string, number> = {
  sept: 9,
  set: 9,
  mrz: 3,
  janner: 1,
};
