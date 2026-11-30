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

// "C1" for CEFR, which needs no name; another scale with its name, since
// "N2" alone means nothing: "JLPT N2".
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

// The CEFR level the form's picker can show, or undefined when the stored
// scale is something else (another framework, a level like "C1+").
export function cefrLevel(scale: unknown): CefrLevel | undefined {
  if (!isRecord(scale) || !isCefrFramework(cleanText(scale.framework))) {
    return undefined;
  }
  const level = cleanText(scale.level).toUpperCase();
  return CEFR_LEVELS.find((item) => item === level);
}
