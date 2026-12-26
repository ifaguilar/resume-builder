import { WORD_TYPES } from "#/features/ai-import/constants";
import type { ShownProblem } from "#/features/ai-import/import-problem";

const WORD_NAME = /\.docx?$/i;

type Picked = { file: File } | { problem: ShownProblem } | undefined;

export function pickedFile(files: ArrayLike<File> | null): Picked {
  const file = files?.[0];
  if (files === null || file === undefined) {
    return undefined;
  }
  if (files.length > 1) {
    return { problem: "severalFiles" };
  }
  return WORD_TYPES.includes(file.type) || WORD_NAME.test(file.name)
    ? { problem: "word" }
    : { file };
}
