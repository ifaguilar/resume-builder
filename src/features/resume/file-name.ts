import {
  FILE_NAME_EDGES,
  FILE_NAME_GAPS,
  FILE_NAME_MAX_LENGTH,
  FILE_NAME_SEPARATOR,
  FILE_NAME_UNSAFE,
} from "#/features/resume/constants";
import { cleanText } from "#/features/resume/stored-value";

function trimEdges(text: string): string {
  return text.replace(FILE_NAME_EDGES, "");
}

export function cleanFileName(value: unknown): string {
  const joined = trimEdges(
    cleanText(value)
      .replace(FILE_NAME_GAPS, FILE_NAME_SEPARATOR)
      .replace(FILE_NAME_UNSAFE, "")
      .replace(FILE_NAME_GAPS, FILE_NAME_SEPARATOR),
  );
  return trimEdges(Array.from(joined).slice(0, FILE_NAME_MAX_LENGTH).join(""));
}
