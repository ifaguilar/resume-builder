import { placeEntries } from "#/features/fact-check/entry-blocks";
import type { EntryBlocks } from "#/features/fact-check/entry-blocks";
import type { FactReason } from "#/features/fact-check/fact-reason";
import { factsOf } from "#/features/fact-check/field-rules";
import type {
  Fact,
  FactKind,
  FactPath,
} from "#/features/fact-check/field-rules";
import {
  findCountry,
  findDate,
  findJobType,
  findPhone,
} from "#/features/fact-check/find-coded-fact";
import {
  findLink,
  findNetwork,
  findUsername,
} from "#/features/fact-check/find-link";
import {
  findName,
  findSentences,
  findSkill,
  findWords,
} from "#/features/fact-check/find-text-fact";
import type { Finding } from "#/features/fact-check/find-text-fact";
import type { DateRole } from "#/features/fact-check/source-dates";
import { lineAt, readSource } from "#/features/fact-check/source-text";
import type { SourceText } from "#/features/fact-check/source-text";
import { findUnusedLines } from "#/features/fact-check/unused-lines";
import type { Resume } from "#/features/resume/resume-schema";
import { cleanText } from "#/features/resume/stored-value";
import type { PdfText } from "#/shared/lib/pdf-text";

export type FactCheck = {
  path: FactPath;
  value: string;
  reason?: FactReason;
  line?: number;
};

export type FactReport = { checks: FactCheck[]; unusedLines: number[] };

const ROLE_BY_FIELD: Partial<Record<string, DateRole>> = {
  startDate: "start",
  endDate: "end",
};
const AFTER_TITLE = ["name", "area"];
const NOT_FOUND: Finding = { reason: "missing", matches: [] };

type Find = (
  source: SourceText,
  value: string,
  entry: Record<string, unknown>,
) => Finding | Finding[];

const FIND_BY_KIND: Record<FactKind, Find> = {
  sentence: findSentences,
  name: (source, value) => findName(source, value),
  title: (source, value, entry) =>
    findName(source, value, {
      followedBy: AFTER_TITLE.map((key) => cleanText(entry[key])),
    }),
  skill: findSkill,
  date: findDate,
  phone: findPhone,
  link: findLink,
  username: findUsername,
  network: findNetwork,
  country: findCountry,
  jobType: findJobType,
  text: (source, value) => findWords(source, value),
};

function rightEnd(
  source: SourceText,
  path: FactPath,
  { reason, matches }: Finding,
): Finding {
  const role = ROLE_BY_FIELD[String(path.at(-1))];
  if (reason !== undefined || role === undefined) {
    return { reason, matches };
  }
  const right = matches.filter(({ from }) => {
    const date = source.dates.find((other) => other.from === from);
    return date?.role === undefined || date.role === role;
  });
  return right.length > 0
    ? { matches: right }
    : { reason: "otherEnd", matches };
}

function inOwnEntry(
  source: SourceText,
  blocks: EntryBlocks,
  { path, kind, entry }: Fact,
  { reason, matches }: Finding,
): Finding {
  if (reason !== undefined || matches.length === 0 || kind === "skill") {
    return { reason, matches };
  }
  const own = matches.filter(({ from }) =>
    blocks.owns(entry, path, lineAt(source, from)),
  );
  return own.length > 0 ? { matches: own } : { reason: "otherEntry", matches };
}

function findFact(
  source: SourceText,
  blocks: EntryBlocks,
  fact: Fact,
): Finding[] {
  const { path, kind, value, entry } = fact;
  return [FIND_BY_KIND[kind](source, value, entry)]
    .flat()
    .map((finding) => inOwnEntry(source, blocks, fact, finding))
    .map((finding) => rightEnd(source, path, finding));
}

function checkOf(
  { path, value }: Fact,
  source: SourceText,
  findings: Finding[],
) {
  const { reason, matches } =
    findings.find((finding) => finding.reason !== undefined) ??
    findings[0] ??
    NOT_FOUND;
  const match = matches[0];
  return { path, value, reason, line: match && lineAt(source, match.from) };
}

function missingEnds(
  source: SourceText,
  facts: Fact[],
  found: Finding[][],
): FactCheck[] {
  return facts.flatMap(({ path, entry }, index) => {
    if (path.at(-1) !== "startDate" || cleanText(entry.endDate) !== "") {
      return [];
    }
    const from = found[index]?.[0]?.matches[0]?.from;
    const start = source.dates.findIndex((date) => date.from === from);
    const end = source.dates[start + 1];
    return start !== -1 &&
      source.dates[start]?.role === "start" &&
      end?.role === "end"
      ? [
          {
            path: [...path.slice(0, -1), "endDate"],
            value: "",
            reason: "ended" as const,
            line: lineAt(source, end.from),
          },
        ]
      : [];
  });
}

export function checkFacts(resume: Resume, pdf: PdfText): FactReport {
  const source = readSource(pdf);
  const facts = factsOf(resume);
  if (source.keys === "") {
    return {
      checks: facts.map(({ path, value }) => ({
        path,
        value,
        reason: "noText",
      })),
      unusedLines: [],
    };
  }
  const blocks = placeEntries(source, resume);
  const found = facts.map((fact) => findFact(source, blocks, fact));
  return {
    checks: [
      ...facts.map((fact, index) => checkOf(fact, source, found[index] ?? [])),
      ...missingEnds(source, facts, found),
    ],
    unusedLines: findUnusedLines(
      source,
      found.flat().flatMap(({ matches }) => matches.slice(0, 1)),
    ),
  };
}
