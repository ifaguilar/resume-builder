import {
  DIGIT,
  JOINERS,
  LETTER,
  SENTENCE_BREAK,
  SHORT_WORD_LENGTH,
  SIMILAR_SHARE,
  WORD,
} from "#/features/fact-check/constants";
import type { FactReason } from "#/features/fact-check/fact-reason";
import { findText } from "#/features/fact-check/source-text";
import type {
  SourceMatch,
  SourceText,
} from "#/features/fact-check/source-text";
import { blockTexts, parseBlocks } from "#/features/resume/markdown-blocks";

export type Finding = { reason?: FactReason; matches: SourceMatch[] };

const WORD_BEFORE = /[^\s.,;:|()·–—/]+$/;
const WORD_AFTER = /^[^\s.,;:|()·–—/]+/;
const LONGEST_WORD = 40;

function wordsOf(text: string): Set<string> {
  return new Set(text.normalize("NFKC").toLowerCase().match(WORD));
}

function lengthOf(words: Iterable<string>): number {
  return [...words].join("").length;
}

function closestLine(source: SourceText, value: string): Finding {
  const words = wordsOf(value);
  const shared = source.lines.map(({ text }) =>
    [...wordsOf(text)].filter((word) => words.has(word)),
  );
  const scores = shared.map(lengthOf);
  const best = Math.max(...scores);
  const line = scores.indexOf(best);
  const around = new Set(
    shared.slice(Math.max(0, line - 1), line + 1 + 1).flat(),
  );
  if (best === 0 || lengthOf(around) < lengthOf(words) * SIMILAR_SHARE) {
    return { reason: "missing", matches: [] };
  }
  const from = source.lineStarts[line] ?? 0;
  const to = (source.lineStarts[line + 1] ?? source.text.length) - 1;
  return { reason: "reworded", matches: [{ from, to }] };
}

export function findWords(
  source: SourceText,
  value: string,
  sameCase = false,
): Finding {
  const found = findText(source, value, sameCase);
  if (found.length === 0) {
    return closestLine(source, value);
  }
  const exact = found.filter(({ sameAccents }) => sameAccents);
  return exact.length > 0
    ? { matches: exact }
    : { reason: "accent", matches: found };
}

export function findSkill(source: SourceText, value: string): Finding {
  return findWords(source, value, value.length <= SHORT_WORD_LENGTH);
}

function wordBefore(source: SourceText, { from }: SourceMatch): string {
  return source.text.charAt(from - 1) === " "
    ? (WORD_BEFORE.exec(
        source.text.slice(Math.max(0, from - LONGEST_WORD), from - 1),
      )?.[0] ?? "")
    : "";
}

function wordAfter(source: SourceText, { to }: SourceMatch): string {
  return source.text.charAt(to) === " "
    ? (WORD_AFTER.exec(source.text.slice(to + 1, to + LONGEST_WORD))?.[0] ?? "")
    : "";
}

function isJoiner(word: string): boolean {
  return JOINERS.has(word.toLowerCase());
}

export function findName(
  source: SourceText,
  value: string,
  title?: { followedBy: string[] },
): Finding {
  const { reason, matches } = findWords(source, value);
  if (reason !== undefined) {
    return { reason, matches };
  }
  const whole = matches.filter((match) => {
    const before = wordBefore(source, match);
    const after = wordAfter(source, match);
    const afterJoiner = match.to + 1 + after.length + 1;
    const startsCleanly = !LETTER.test(before) || (!title && isJoiner(before));
    const endsCleanly =
      !LETTER.test(after) ||
      source.dates.some(({ from }) => from === match.to + 1) ||
      (isJoiner(after) &&
        (!title ||
          title.followedBy.some((next) =>
            findText(source, next).some(({ from }) => from === afterJoiner),
          )));
    return startsCleanly && endsCleanly;
  });
  return whole.length > 0
    ? { matches: whole }
    : { reason: "shortened", matches };
}

function findSentence(source: SourceText, sentence: string): Finding {
  const { reason, matches } = findWords(source, sentence);
  const whole = matches.filter(
    (match) =>
      !DIGIT.test(source.text.charAt(match.to - 1)) ||
      !LETTER.test(wordAfter(source, match)),
  );
  return reason !== undefined || whole.length > 0
    ? { reason, matches: whole.length > 0 ? whole : matches }
    : { reason: "shortened", matches };
}

export function findSentences(source: SourceText, markdown: string): Finding[] {
  return blockTexts(parseBlocks(markdown)).flatMap((text) => {
    const whole = findSentence(source, text);
    const sentences = text.split(SENTENCE_BREAK);
    return whole.reason === undefined || sentences.length === 1
      ? [whole]
      : sentences.map((sentence) => findSentence(source, sentence));
  });
}
