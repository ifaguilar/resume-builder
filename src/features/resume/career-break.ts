import { CAREER_BREAK_TYPE } from "#/features/resume/constants";
import { cleanText } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

export function isCareerBreak(entry: unknown): boolean {
  return isRecord(entry) && cleanText(entry.type) === CAREER_BREAK_TYPE;
}
