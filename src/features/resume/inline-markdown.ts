import { Lexer } from "marked";
import type { MarkedToken, Token } from "marked";

import {
  ALLOWED_LINK,
  EMPHASIS_MARK,
  HARD_BREAK,
  LINK_URL_SPECIAL,
  MARKDOWN_SPECIAL,
  STRONG_EMPHASIS_MARK,
  STRONG_MARK,
  WORD_CHARACTER,
} from "#/features/resume/constants";
import type { RichText, TextRun } from "#/features/resume/rich-text";

type Style = Omit<TextRun, "text">;

type Edges = { before: string; after: string };

const NO_STYLE: Style = {};
const NO_EDGES: Edges = { before: "", after: "" };
const LEXER_OPTIONS = { gfm: false };
const LEADING_SPACE = /^\s*/;
const TRAILING_SPACE = /\s*$/;
const SPACE_AT_BREAK = /[ \t]+(?=\n)/g;
const TRAILING_LINE_SPACE = /[ \t]+$/;
const URL_PARENTHESES: Partial<Record<string, string>> = {
  "(": "%28",
  ")": "%29",
};

function isToken<T extends MarkedToken["type"]>(
  token: Token,
  type: T,
): token is Extract<MarkedToken, { type: T }> {
  return token.type === type;
}

function sameStyle(a: Style, b: Style): boolean {
  return a.bold === b.bold && a.italic === b.italic && a.href === b.href;
}

function styleOf(run: TextRun): Style {
  const style: Style = {};
  if (run.bold) {
    style.bold = true;
  }
  if (run.italic) {
    style.italic = true;
  }
  if (run.href !== undefined) {
    style.href = run.href;
  }
  return style;
}

function push(runs: TextRun[], text: string, style: Style) {
  if (!text) {
    return;
  }
  const last = runs.at(-1);
  if (last && sameStyle(last, style)) {
    last.text += text;
  } else {
    runs.push({ text, ...style });
  }
}

function coversWholeWords(raw: string, mark: string, edges: Edges): boolean {
  return (
    raw.startsWith(mark) &&
    !WORD_CHARACTER.test(edges.before) &&
    !WORD_CHARACTER.test(edges.after)
  );
}

function walk(tokens: Token[], style: Style, edges: Edges, runs: TextRun[]) {
  tokens.forEach((token, index) => {
    const own: Edges = {
      before: tokens[index - 1]?.raw.at(-1) ?? edges.before,
      after: tokens[index + 1]?.raw.at(0) ?? edges.after,
    };
    if (isToken(token, "text") || isToken(token, "escape")) {
      push(runs, token.text, style);
    } else if (isToken(token, "br")) {
      push(runs, HARD_BREAK, style);
    } else if (
      isToken(token, "strong") &&
      coversWholeWords(token.raw, STRONG_MARK, own)
    ) {
      walk(token.tokens, { ...style, bold: true }, own, runs);
    } else if (
      isToken(token, "em") &&
      coversWholeWords(token.raw, EMPHASIS_MARK, own)
    ) {
      walk(token.tokens, { ...style, italic: true }, own, runs);
    } else if (isToken(token, "link") && ALLOWED_LINK.test(token.href)) {
      walk(token.tokens, { ...style, href: token.href }, own, runs);
    } else {
      push(runs, token.raw, style);
    }
  });
}

export function parseInline(text: string): RichText {
  const runs: TextRun[] = [];
  walk(Lexer.lexInline(text, LEXER_OPTIONS), NO_STYLE, NO_EDGES, runs);
  return runs;
}

function encodeUrl(href: string): string {
  return href.replace(
    LINK_URL_SPECIAL,
    (character) => URL_PARENTHESES[character] ?? encodeURIComponent(character),
  );
}

function withoutSpacesAtBreaks(runs: RichText): RichText {
  return runs.map((run, index) => {
    let text = run.text.replace(SPACE_AT_BREAK, "");
    if (runs[index + 1]?.text.startsWith(HARD_BREAK)) {
      text = text.replace(TRAILING_LINE_SPACE, "");
    }
    return { ...run, text };
  });
}

function withoutLink({ href: _href, ...run }: TextRun): Style {
  return styleOf({ ...run, text: "" });
}

function splitEdges(text: string): [string, string, string] {
  const lead = LEADING_SPACE.exec(text)?.[0] ?? "";
  const core = text.slice(lead.length).trimEnd();
  return [lead, core, text.slice(lead.length + core.length)];
}

function withMarksOnWords(runs: RichText): RichText {
  const result: TextRun[] = [];
  for (const run of runs) {
    const href =
      run.href !== undefined && ALLOWED_LINK.test(run.href)
        ? encodeUrl(run.href)
        : undefined;
    const plain: Style = href === undefined ? {} : { href };
    const marked = styleOf({ ...run, href });
    const [lead, core, trail] = splitEdges(run.text);
    push(result, lead, plain);
    push(result, core, marked);
    push(result, trail, plain);
  }
  return result;
}

function withLinksOnWords(runs: RichText): RichText {
  const result: TextRun[] = [];
  runs.forEach((run, index) => {
    if (run.href === undefined) {
      push(result, run.text, styleOf(run));
      return;
    }
    const opens = runs[index - 1]?.href !== run.href;
    const closes = runs[index + 1]?.href !== run.href;
    const [lead, core, trail] = splitEdges(run.text);
    const unlinked = withoutLink(run);
    push(result, opens ? lead : "", unlinked);
    push(
      result,
      `${opens ? "" : lead}${core}${closes ? "" : trail}`,
      styleOf(run),
    );
    push(result, closes ? trail : "", unlinked);
  });
  return result;
}

function normalize(runs: RichText): RichText {
  const split = withoutSpacesAtBreaks(withLinksOnWords(withMarksOnWords(runs)));
  const merged: TextRun[] = [];
  for (const run of split) {
    push(merged, run.text, styleOf(run));
  }
  return merged;
}

function isWord(character: string | undefined): boolean {
  return character !== undefined && WORD_CHARACTER.test(character);
}

function withoutMarks({ text, href }: TextRun): TextRun {
  return href === undefined ? { text } : { text, href };
}

function touchesWord(run: TextRun, index: number, runs: RichText): boolean {
  const startsAtWord =
    run.text === run.text.trimStart() && isWord(runs[index - 1]?.text.at(-1));
  const endsAtWord =
    run.text === run.text.trimEnd() && isWord(runs[index + 1]?.text.at(0));
  return startsAtWord || endsAtWord;
}

function withWholeWordMarks(runs: RichText): RichText {
  return normalize(
    runs.map((run, index) =>
      markOf(run) && touchesWord(run, index, runs) ? withoutMarks(run) : run,
    ),
  );
}

function escapeText(text: string, escape: boolean): string {
  return escape ? text.replace(MARKDOWN_SPECIAL, "\\$&") : text;
}

function markOf(style: Style): string {
  if (style.bold && style.italic) {
    return STRONG_EMPHASIS_MARK;
  }
  if (style.bold) {
    return STRONG_MARK;
  }
  return style.italic ? EMPHASIS_MARK : "";
}

function styled(run: TextRun, escape: boolean): string {
  const text = escapeText(run.text, escape);
  const mark = markOf(run);
  if (!mark) {
    return text;
  }
  const lead = LEADING_SPACE.exec(text)?.[0] ?? "";
  const trail = TRAILING_SPACE.exec(text)?.[0] ?? "";
  const core = text.slice(lead.length, text.length - trail.length);
  return `${lead}${mark}${core}${mark}${trail}`;
}

function build(runs: RichText, escape: boolean): string {
  const groups: TextRun[][] = [];
  for (const run of runs) {
    const last = groups.at(-1);
    if (last && run.href !== undefined && last[0]?.href === run.href) {
      last.push(run);
    } else {
      groups.push([run]);
    }
  }
  return groups
    .map((group) => {
      const inner = group.map((run) => styled(run, escape)).join("");
      const href = group[0]?.href;
      return href === undefined ? inner : `[${inner}](${href})`;
    })
    .join("");
}

function sameRuns(a: RichText, b: RichText): boolean {
  return (
    a.length === b.length &&
    a.every((run, index) => {
      const other = b[index];
      return (
        other !== undefined && run.text === other.text && sameStyle(run, other)
      );
    })
  );
}

export function serializeInline(runs: RichText): string {
  const target = normalize(runs);
  const wholeWords = withWholeWordMarks(target);
  const attempts = [
    { runs: target, escape: false },
    { runs: target, escape: true },
    { runs: wholeWords, escape: false },
    { runs: wholeWords, escape: true },
  ];
  for (const attempt of attempts) {
    const markdown = readsBack(attempt.runs, attempt.escape);
    if (markdown !== undefined) {
      return markdown;
    }
  }
  const drops = [
    ...wholeWords.flatMap((run, index) =>
      markOf(run)
        ? [
            (item: TextRun, at: number) =>
              at === index ? withoutMarks(item) : item,
          ]
        : [],
    ),
    ...[...new Set(wholeWords.flatMap((run) => run.href ?? []))].map(
      (href) => (item: TextRun) =>
        item.href === href ? { ...withoutLink(item), text: item.text } : item,
    ),
  ];
  const alone = drops.map((drop) => normalize(wholeWords.map(drop)));
  const together = drops.map((_, count) =>
    normalize(
      wholeWords.map((run, index) =>
        drops
          .slice(0, count + 1)
          .reduce((item, drop) => drop(item, index), run),
      ),
    ),
  );
  for (const candidate of [...alone, ...together]) {
    const markdown = readsBack(candidate, true);
    if (markdown !== undefined) {
      return markdown;
    }
  }
  return build(normalize(target.map(({ text }) => ({ text }))), true);
}

function readsBack(runs: RichText, escape: boolean): string | undefined {
  const markdown = build(runs, escape);
  return sameRuns(parseInline(markdown), runs) ? markdown : undefined;
}
