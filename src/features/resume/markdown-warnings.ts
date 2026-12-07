import { isCareerBreak } from "#/features/resume/career-break";
import {
  MARKDOWN_BLOCK_LINE,
  MARKDOWN_HEADING_LINE,
  WARNING_MESSAGES,
} from "#/features/resume/constants";
import type { ResumeWarning } from "#/features/resume/validate-resume";
import { isRecord } from "#/shared/lib/is-record";

type WarningPath = ResumeWarning["path"];

type Rule = { pattern: RegExp; message: () => string };

const BLOCK_RULE: Rule = {
  pattern: MARKDOWN_BLOCK_LINE,
  message: WARNING_MESSAGES.markdownBlock,
};
const HEADING_RULE: Rule = {
  pattern: MARKDOWN_HEADING_LINE,
  message: WARNING_MESSAGES.markdownHeading,
};

type EntryField = {
  section: string;
  key: string;
  rule: Rule;
  drawn?: (entry: unknown) => boolean;
};

const ENTRY_MARKDOWN_FIELDS: readonly EntryField[] = [
  { section: "work", key: "summary", rule: BLOCK_RULE, drawn: isCareerBreak },
  { section: "work", key: "highlights", rule: BLOCK_RULE },
  { section: "projects", key: "description", rule: HEADING_RULE },
  { section: "projects", key: "highlights", rule: BLOCK_RULE },
];
const SUMMARY_PATH = ["basics", "summary"] as const;

function matches(value: unknown, { pattern }: Rule): boolean {
  const texts = Array.isArray(value) ? value : [value];
  return texts.some((text) => typeof text === "string" && pattern.test(text));
}

export function markdownWarnings(input: unknown): ResumeWarning[] {
  if (!isRecord(input)) {
    return [];
  }
  const warnings: ResumeWarning[] = [];

  function warn(path: WarningPath, rule: Rule) {
    warnings.push({ path, message: rule.message() });
  }

  const [basicsKey, summaryKey] = SUMMARY_PATH;
  const basics = input[basicsKey];
  if (isRecord(basics) && matches(basics[summaryKey], HEADING_RULE)) {
    warn([...SUMMARY_PATH], HEADING_RULE);
  }

  for (const { section, key, rule, drawn } of ENTRY_MARKDOWN_FIELDS) {
    const entries = input[section];
    if (!Array.isArray(entries)) {
      continue;
    }
    entries.forEach((entry: unknown, index) => {
      if (
        isRecord(entry) &&
        (drawn?.(entry) ?? true) &&
        matches(entry[key], rule)
      ) {
        warn([section, index, key], rule);
      }
    });
  }

  return warnings;
}
