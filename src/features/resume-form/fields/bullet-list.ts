import {
  parseInline,
  serializeInline,
} from "#/features/resume/inline-markdown";
import { isBlankText } from "#/features/resume/stored-value";

const LIST_MARKER = /^\s*(?:[•·▪◦‣∙*-]|\d+[.)])\s+/;
const LINE_BREAK = /\r?\n/;

export type CaretSplit = { before: string; after: string };

export function joinMarkdown(first: string, second: string): string {
  if (first === "") {
    return second;
  }
  if (second === "") {
    return first;
  }
  return serializeInline([...parseInline(first), ...parseInline(second)]);
}

export function tidyBullets(items: readonly unknown[]): unknown[] {
  return items.flatMap((item) => {
    if (isBlankText(item)) {
      return [];
    }
    return [typeof item === "string" ? item.trim() : item];
  });
}

export function toBulletLines(pasted: string): string[] {
  return pasted
    .split(LINE_BREAK)
    .map((line) => line.replace(LIST_MARKER, "").trim())
    .filter((line) => line !== "");
}

export function pasteBullets(
  items: readonly string[],
  index: number,
  { before, after }: CaretSplit,
  lines: readonly string[],
): { items: string[]; lastIndex: number } {
  if (before.trim() !== "" && after.trim() === "") {
    return {
      items: [
        ...items.slice(0, index),
        before.trimEnd(),
        ...lines,
        ...items.slice(index + 1),
      ],
      lastIndex: index + lines.length,
    };
  }
  const [first = "", ...rest] = lines;
  const merged = [joinMarkdown(before, first), ...rest];
  const lastIndex = index + merged.length - 1;
  merged[merged.length - 1] = joinMarkdown(merged.at(-1) ?? "", after);
  return {
    items: [...items.slice(0, index), ...merged, ...items.slice(index + 1)],
    lastIndex,
  };
}
