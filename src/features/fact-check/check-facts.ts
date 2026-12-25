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
import { lineAt, readSource } from "#/features/fact-check/source-text";
import type { SourceText } from "#/features/fact-check/source-text";
import type { Resume } from "#/features/resume/resume-schema";
import { cleanText } from "#/features/resume/stored-value";
import type { PdfText } from "#/shared/lib/pdf-text";

export type FactCheck = {
  path: FactPath;
  value: string;
  reason?: FactReason;
  line?: number;
};

export type FactReport = { checks: FactCheck[] };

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

function findFact(source: SourceText, { kind, value, entry }: Fact): Finding[] {
  return [FIND_BY_KIND[kind](source, value, entry)].flat();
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
    };
  }
  return {
    checks: facts.map((fact) => checkOf(fact, source, findFact(source, fact))),
  };
}
