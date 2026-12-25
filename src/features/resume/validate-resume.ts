import type { z } from "zod";

import { WARNING_MESSAGES } from "#/features/resume/constants";
import { dateWarnings } from "#/features/resume/date-rules";
import { markdownWarnings } from "#/features/resume/markdown-warnings";
import { resumeSchema } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/resume-warning";

type WarningPath = ResumeWarning["path"];

function toPath(path: readonly PropertyKey[]): WarningPath {
  return path.map((key) => (typeof key === "number" ? key : String(key)));
}

const EXPECTED_FORMATS: ReadonlyMap<string, () => string> = new Map([
  ["string", WARNING_MESSAGES.text],
  ["array", WARNING_MESSAGES.list],
  ["object", WARNING_MESSAGES.fields],
  ["record", WARNING_MESSAGES.fields],
  ["boolean", WARNING_MESSAGES.yesOrNo],
]);

function expectedFormat(issue: z.core.$ZodRawIssue): string | undefined {
  return issue.code === "invalid_type"
    ? EXPECTED_FORMATS.get(issue.expected)?.()
    : undefined;
}

function isRootTypeMismatch(issue: z.core.$ZodIssue): boolean {
  return issue.code === "invalid_type" && issue.path.length === 0;
}

function toWarnings(
  issue: z.core.$ZodIssue,
  prefix: WarningPath,
): ResumeWarning[] {
  const path = [...prefix, ...toPath(issue.path)];

  if (issue.code === "unrecognized_keys") {
    return issue.keys.map((key) => ({
      path: [...path, key],
      message: WARNING_MESSAGES.unknownKey(key),
    }));
  }

  if (issue.code === "invalid_union") {
    const relevant = issue.errors.filter(
      (branch) => !branch.every(isRootTypeMismatch),
    );
    const [onlyBranch] = relevant;
    if (relevant.length === 1 && onlyBranch) {
      return onlyBranch.flatMap((inner) => toWarnings(inner, path));
    }
  }

  return [{ path, message: issue.message }];
}

export function validateResume(
  input: unknown,
  { today = Temporal.Now.plainDateISO() }: { today?: Temporal.PlainDate } = {},
): { warnings: ResumeWarning[] } {
  const result = resumeSchema.safeParse(input, { error: expectedFormat });
  const schemaWarnings = result.success
    ? []
    : result.error.issues.flatMap((issue) => toWarnings(issue, []));
  return {
    warnings: [
      ...schemaWarnings,
      ...dateWarnings(input, today),
      ...markdownWarnings(input),
    ],
  };
}
