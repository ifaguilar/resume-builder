import {
  FIELD_PATH_SEPARATOR,
  LIST_INDEX,
  LIST_INDEX_PATTERN,
} from "#/features/resume/constants";

export function fieldPattern(path: readonly (string | number)[]): string {
  return path.reduce<string>((pattern, segment) => {
    if (typeof segment === "number") {
      return `${pattern}${LIST_INDEX_PATTERN}`;
    }
    return pattern === ""
      ? segment
      : `${pattern}${FIELD_PATH_SEPARATOR}${segment}`;
  }, "");
}

export function fieldNamePattern(name: string): string {
  return name.replaceAll(LIST_INDEX, LIST_INDEX_PATTERN);
}
