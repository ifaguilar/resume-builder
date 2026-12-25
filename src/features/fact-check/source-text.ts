import {
  DASH,
  DIGIT,
  DIGIT_SEPARATOR,
  KEPT_CHARACTER,
  LETTER,
  LINE_BREAK,
  MINUS,
  VISIBLE,
  WIDE_GAP,
} from "#/features/fact-check/constants";
import { readDates } from "#/features/fact-check/source-dates";
import type { SourceDate } from "#/features/fact-check/source-dates";
import type { PdfLine, PdfText } from "#/shared/lib/pdf-text";

type KeyCharacter = {
  key: string;
  written: string;
  at: number;
  startsWord: boolean;
  endsWord: boolean;
};

export type SourceText = PdfText & {
  text: string;
  lineStarts: number[];
  characters: KeyCharacter[];
  keys: string;
  dates: SourceDate[];
};

export type SourceMatch = { from: number; to: number };
type FoundText = SourceMatch & { sameAccents: boolean };

const ACCENTS = /\p{M}/gu;
const BEFORE_MINUS = /[\s(]/;
const NUMBER_BEFORE = /\d[.,]$/;
const NUMBER_AFTER = /^[.,]\d/;
const NUMBER_PART_LENGTH = 2;

function separatorBetween(text: string, from: number, to: number): string {
  const between = text.slice(from, to);
  const separator = DIGIT_SEPARATOR.exec(between)?.[0];
  return separator ?? (DASH.test(between) ? MINUS : " ");
}

function isMinus(text: string, at: number): boolean {
  return (
    DASH.test(text.charAt(at)) &&
    DIGIT.test(text.charAt(at + 1)) &&
    (at === 0 || BEFORE_MINUS.test(text.charAt(at - 1)))
  );
}

function isBrokenWord(text: string, from: number, to: number): boolean {
  return (
    LETTER.test(text.charAt(from - 1)) &&
    DASH.test(text.charAt(from)) &&
    text.slice(from + 1, to).trim() === "" &&
    text.slice(from, to).includes(LINE_BREAK)
  );
}

function readCharacters(text: string): KeyCharacter[] {
  const characters: KeyCharacter[] = [];
  let end = 0;
  let at = 0;
  for (const written of text) {
    const minus = isMinus(text, at);
    if (minus || KEPT_CHARACTER.test(written)) {
      const previous = characters.at(-1);
      const skipped = text.slice(end, at);
      const startsWord =
        !previous || (VISIBLE.test(skipped) && !isBrokenWord(text, end, at));
      if (previous && startsWord) {
        previous.endsWord = true;
        if (DIGIT.test(previous.written) && DIGIT.test(written)) {
          const separator = separatorBetween(text, end, at);
          characters.push({
            key: separator,
            written: separator,
            at: end,
            startsWord: false,
            endsWord: false,
          });
        }
      }
      const base = minus
        ? MINUS
        : written
            .normalize("NFD")
            .replace(ACCENTS, "")
            .toUpperCase()
            .toLowerCase();
      let isFirst = true;
      for (const key of base) {
        characters.push({
          key,
          written,
          at,
          startsWord: startsWord && isFirst,
          endsWord: false,
        });
        isFirst = false;
      }
      end = at + written.length;
    }
    at += written.length;
  }
  const last = characters.at(-1);
  if (last) {
    last.endsWord = true;
  }
  return characters;
}

function keysOf(characters: KeyCharacter[]): string {
  return characters.map(({ key }) => key).join("");
}

export function keysIn(text: string): string {
  return keysOf(readCharacters(text.normalize("NFKC")));
}

function withGaps({ text, gaps }: PdfLine): string {
  const cuts = [0, ...gaps, text.length];
  return cuts
    .slice(1)
    .map((cut, index) => text.slice(cuts[index], cut).normalize("NFKC").trim())
    .join(WIDE_GAP);
}

export function readSource(pdf: PdfText): SourceText {
  const lineStarts: number[] = [];
  let text = "";
  for (const line of pdf.lines) {
    lineStarts.push(text.length);
    text += withGaps(line) + LINE_BREAK;
  }
  const characters = readCharacters(text);
  return {
    ...pdf,
    text,
    lineStarts,
    characters,
    keys: keysOf(characters),
    dates: readDates(text),
  };
}

export function lineAt({ lineStarts }: SourceText, at: number): number {
  return lineStarts.findLastIndex((start) => start <= at);
}

function cutsNumber(text: string, { from, to }: SourceMatch): boolean {
  return (
    (DIGIT.test(text.charAt(from)) &&
      NUMBER_BEFORE.test(
        text.slice(Math.max(0, from - NUMBER_PART_LENGTH), from),
      )) ||
    (DIGIT.test(text.charAt(to - 1)) &&
      NUMBER_AFTER.test(text.slice(to, to + NUMBER_PART_LENGTH)))
  );
}

export function findText(
  source: SourceText,
  value: string,
  sameCase = false,
): FoundText[] {
  const wanted = readCharacters(value.normalize("NFKC"));
  const keys = keysOf(wanted);
  if (keys === "") {
    return [];
  }
  const found: FoundText[] = [];
  for (
    let start = source.keys.indexOf(keys);
    start !== -1;
    start = source.keys.indexOf(keys, start + 1)
  ) {
    const characters = source.characters.slice(start, start + wanted.length);
    const first = characters[0];
    const last = characters.at(-1);
    if (!first?.startsWord || !last?.endsWord) {
      continue;
    }
    const differs = characters.some(
      ({ written }, index) => written !== wanted[index]?.written,
    );
    const match = { from: first.at, to: last.at + last.written.length };
    if ((sameCase && differs) || cutsNumber(source.text, match)) {
      continue;
    }
    found.push({
      ...match,
      sameAccents: characters.every(({ written }, index) =>
        keepsAccent(written, wanted[index]?.written ?? ""),
      ),
    });
  }
  return found;
}

function accentOf(character: string): string {
  return character.normalize("NFD").slice(1);
}

function keepsAccent(written: string, value: string): boolean {
  const accent = accentOf(written);
  return accent === "" || accent === accentOf(value);
}
