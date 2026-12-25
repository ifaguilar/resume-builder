import { LINE_BREAK } from "#/features/fact-check/constants";
import type { Finding } from "#/features/fact-check/find-text-fact";
import { findWords } from "#/features/fact-check/find-text-fact";
import type {
  SourceMatch,
  SourceText,
} from "#/features/fact-check/source-text";

type SourceLink = { address: string; match?: SourceMatch };

const TOKEN = /[^\s|,;()<>•·]+/gu;
const LABEL = /^[^:/@]*:(?!\/\/)/;
const LINK_START = /^(?:https?:\/\/)?(?:www\.)?/;
const LINK_END = /[./:]+$/;
const BREAK_HYPHEN = /-$/;
const LINK_LIKE = /[@.]/;
const NAME_BEFORE = /[\p{L}\p{N}][-_.]$/u;
const NAME_AFTER = /^[-_.][\p{L}\p{N}]/u;
const NAME_PART_LENGTH = 2;
const NOT_WORD = /[^\p{L}\p{N}]/gu;

function bareAddress(link: string): string {
  return link
    .trim()
    .toLowerCase()
    .replace(LABEL, "")
    .replace(LINK_START, "")
    .replace(LINK_END, "");
}

function linksIn({ text, links }: SourceText): SourceLink[] {
  const tokens = [...text.matchAll(TOKEN)].map((token) => ({
    written: token[0],
    from: token.index,
    to: token.index + token[0].length,
  }));
  const inText = tokens.flatMap(({ written, from, to }, index) => {
    const whole = { address: bareAddress(written), match: { from, to } };
    const next = tokens[index + 1];
    if (!next || text.slice(to, next.from) !== LINE_BREAK) {
      return [whole];
    }
    const match = { from, to: next.to };
    return [
      whole,
      { address: bareAddress(written + next.written), match },
      {
        address: bareAddress(written.replace(BREAK_HYPHEN, "") + next.written),
        match,
      },
    ];
  });
  return [
    ...links.map((link) => ({ address: bareAddress(link) })),
    ...inText.filter(({ address }) => LINK_LIKE.test(address)),
  ];
}

function matchesOf(links: SourceLink[]): SourceMatch[] {
  return links.flatMap(({ match }) => match ?? []);
}

export function findLink(source: SourceText, value: string): Finding {
  const wanted = bareAddress(value);
  const links = linksIn(source);
  const same = links.filter(({ address }) => address === wanted);
  if (same.length > 0) {
    return { matches: matchesOf(same) };
  }
  const longer = links.filter(({ address }) =>
    address.startsWith(`${wanted}/`),
  );
  return {
    reason: longer.length > 0 ? "shortened" : "missing",
    matches: matchesOf(longer),
  };
}

function findInLinks(
  source: SourceText,
  isIn: (address: string) => boolean,
): Finding | undefined {
  const links = linksIn(source).filter(({ address }) => isIn(address));
  return links.length > 0 ? { matches: matchesOf(links) } : undefined;
}

function isWholeName({ text }: SourceText, { from, to }: SourceMatch) {
  return (
    !NAME_BEFORE.test(text.slice(Math.max(0, from - NAME_PART_LENGTH), from)) &&
    !NAME_AFTER.test(text.slice(to, to + NAME_PART_LENGTH))
  );
}

export function findUsername(source: SourceText, value: string): Finding {
  const wanted = value.toLowerCase().replace(/^@/, "");
  const linked = findInLinks(source, (address) =>
    address.split("/").slice(1).includes(wanted),
  );
  if (linked) {
    return linked;
  }
  const { reason, matches } = findWords(source, wanted);
  const whole = matches.filter((match) => isWholeName(source, match));
  return reason !== undefined || whole.length === 0
    ? { reason: reason ?? "shortened", matches }
    : { matches: whole };
}

export function findNetwork(source: SourceText, value: string): Finding {
  const wanted = value.toLowerCase().replace(NOT_WORD, "");
  return (
    findInLinks(source, (address) =>
      (address.split("/")[0] ?? "").split(".").includes(wanted),
    ) ?? findWords(source, value)
  );
}
