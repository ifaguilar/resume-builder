import { CEFR_FRAMEWORK, CEFR_LEVELS } from "#/features/resume/constants";
import type { CefrLevel } from "#/features/resume/constants";
import { cleanText } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

const SCALE_PART_SEPARATOR = " ";

function isCefrFramework(framework: string): boolean {
  return (
    framework === "" || framework.toUpperCase() === CEFR_FRAMEWORK.toUpperCase()
  );
}

export function formatLanguageScale(scale: unknown): string {
  if (!isRecord(scale)) {
    return "";
  }
  const level = cleanText(scale.level);
  if (level === "") {
    return "";
  }
  const framework = cleanText(scale.framework);
  return isCefrFramework(framework)
    ? level
    : [framework, level].join(SCALE_PART_SEPARATOR);
}

export function cefrLevel(scale: unknown): CefrLevel | undefined {
  if (!isRecord(scale) || !isCefrFramework(cleanText(scale.framework))) {
    return undefined;
  }
  const level = cleanText(scale.level).toUpperCase();
  return CEFR_LEVELS.find((item) => item === level);
}
