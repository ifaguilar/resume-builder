import { isEntrySection } from "#/features/resume-form/field-layouts";
import type { Resume } from "#/features/resume/resume-schema";
import type { ResumeWarning } from "#/features/resume/resume-warning";
import { m } from "#/paraglide/messages.js";

const BASICS_SECTION = "basics" satisfies keyof Resume;

export function warningPlace({ path, message }: ResumeWarning): string {
  const [root, ...rest] = path;
  const hasOwnStep = root === BASICS_SECTION || isEntrySection(root);
  const index = rest.find((part) => typeof part === "number");
  const parts = [
    hasOwnStep ? undefined : root,
    index === undefined
      ? undefined
      : m.form_warning_entry({ number: index + 1 }),
    rest.findLast((part) => typeof part === "string"),
  ];
  return parts
    .filter((part) => part !== undefined && !message.includes(String(part)))
    .join(", ");
}
