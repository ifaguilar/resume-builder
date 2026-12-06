export type TextRange = { start: number; end: number };

const segmenters = new Map<string, Intl.Segmenter>();

function segmenterFor(locale: string | undefined): Intl.Segmenter {
  const key = locale ?? "";
  const cached = segmenters.get(key);
  if (cached) {
    return cached;
  }
  const segmenter = new Intl.Segmenter(locale, { granularity: "word" });
  segmenters.set(key, segmenter);
  return segmenter;
}

function wordAt(
  text: string,
  offset: number,
  locale: string | undefined,
): TextRange | undefined {
  if (offset < 0 || offset >= text.length) {
    return undefined;
  }
  const segment = segmenterFor(locale).segment(text).containing(offset);
  if (!segment?.isWordLike) {
    return undefined;
  }
  return { start: segment.index, end: segment.index + segment.segment.length };
}

export function caretWord(
  text: string,
  offset: number,
  locale?: string,
): TextRange | undefined {
  const word = wordAt(text, offset, locale);
  return word && word.start < offset ? word : undefined;
}

export function wordRange(
  text: string,
  { start, end }: TextRange,
  locale?: string,
): TextRange {
  if (start === end) {
    const word = wordAt(text, start, locale) ?? wordAt(text, start - 1, locale);
    return word ?? { start, end };
  }
  return {
    start: wordAt(text, start, locale)?.start ?? start,
    end: wordAt(text, end - 1, locale)?.end ?? end,
  };
}
