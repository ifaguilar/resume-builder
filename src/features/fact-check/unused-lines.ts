import { SECTION_TITLES } from "#/features/fact-check/constants";
import { keysIn, lineAt } from "#/features/fact-check/source-text";
import type {
  SourceMatch,
  SourceText,
} from "#/features/fact-check/source-text";
import { CV_LANGUAGES } from "#/features/languages/constants";
import { cvWords } from "#/features/languages/cv-language";

const WORDS_LEFT_OUT = 4;
const PAGE_NUMBER = /^\D{0,8}\d{1,3}(?:\D{1,5}\d{1,3})?$/;

function sectionTitles(): Set<string> {
  const ours = CV_LANGUAGES.map(cvWords).flatMap((words) =>
    Object.values(words.sectionTitles).concat(words.languagesLabel),
  );
  return new Set([...SECTION_TITLES, ...ours].map(keysIn));
}

function repeatedLines({ lines }: SourceText): Set<string> {
  const firstPage = new Map<string, number>();
  const repeated = new Set<string>();
  for (const { text, page } of lines) {
    const seenOn = firstPage.get(text);
    if (seenOn !== undefined && seenOn !== page) {
      repeated.add(text);
    }
    firstPage.set(text, seenOn ?? page);
  }
  return repeated;
}

export function findUnusedLines(
  source: SourceText,
  used: SourceMatch[],
): number[] {
  const isUsed = new Uint8Array(source.text.length);
  for (const { from, to } of used) {
    isUsed.fill(1, from, to);
  }
  const charactersIn = new Map<number, number>();
  const unused = new Set<number>();
  let run = { words: 0, characters: new Map<number, number>() };

  function closeRun() {
    for (const [line, count] of run.characters) {
      if (run.words >= WORDS_LEFT_OUT || count === charactersIn.get(line)) {
        unused.add(line);
      }
    }
    run = { words: 0, characters: new Map() };
  }

  const located = source.characters.map((character) => ({
    character,
    line: lineAt(source, character.at),
  }));
  for (const { line } of located) {
    charactersIn.set(line, (charactersIn.get(line) ?? 0) + 1);
  }
  for (const { character, line } of located) {
    if (isUsed[character.at]) {
      closeRun();
      continue;
    }
    run.words += Number(character.startsWord);
    run.characters.set(line, (run.characters.get(line) ?? 0) + 1);
  }
  closeRun();

  const titles = sectionTitles();
  const repeated = repeatedLines(source);
  return [...unused]
    .filter((line) => {
      const text = source.lines[line]?.text ?? "";
      return (
        !titles.has(keysIn(text)) &&
        !repeated.has(text) &&
        !PAGE_NUMBER.test(text)
      );
    })
    .toSorted((a, b) => a - b);
}
