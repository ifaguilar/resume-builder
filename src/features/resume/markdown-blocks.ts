import {
  BULLET_LINE,
  HARD_BREAK,
  NUMBER_LINE,
} from "#/features/resume/constants";
import { parseInline } from "#/features/resume/inline-markdown";
import { richTextString } from "#/features/resume/rich-text";
import type { RichText } from "#/features/resume/rich-text";

export type RichBlock =
  | { kind: "paragraph"; text: RichText }
  | { kind: "bullets"; items: RichText[] }
  | { kind: "numbers"; start: number; items: RichText[] };

type Line =
  | { kind: "text"; text: string }
  | { kind: "bullet"; text: string }
  | { kind: "number"; number: number; text: string };

function readLine(line: string): Line {
  const bullet = BULLET_LINE.exec(line);
  if (bullet) {
    return { kind: "bullet", text: bullet[4] ?? "" };
  }
  const number = NUMBER_LINE.exec(line);
  if (number) {
    return {
      kind: "number",
      number: Number(number[2]),
      text: number[5] ?? "",
    };
  }
  return { kind: "text", text: line };
}

export function parseBlocks(markdown: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  let paragraph: string[] = [];

  function closeParagraph() {
    if (paragraph.length === 0) {
      return;
    }
    const text = parseInline(paragraph.join(HARD_BREAK));
    if (text.length > 0) {
      blocks.push({ kind: "paragraph", text });
    }
    paragraph = [];
  }

  for (const line of markdown.split(HARD_BREAK).map(readLine)) {
    if (line.kind === "text") {
      paragraph.push(line.text);
      continue;
    }
    closeParagraph();
    const item = parseInline(line.text);
    const last = blocks.at(-1);
    if (line.kind === "bullet") {
      if (last?.kind === "bullets") {
        last.items.push(item);
      } else {
        blocks.push({ kind: "bullets", items: [item] });
      }
    } else if (last?.kind === "numbers") {
      last.items.push(item);
    } else {
      blocks.push({ kind: "numbers", start: line.number, items: [item] });
    }
  }
  closeParagraph();
  return blocks;
}

export function blockTexts(blocks: readonly RichBlock[]): string[] {
  return blocks
    .flatMap((block) =>
      block.kind === "paragraph" ? [block.text] : block.items,
    )
    .map(richTextString);
}

export function blocksText(blocks: readonly RichBlock[]): string {
  return blockTexts(blocks).join(HARD_BREAK);
}

export function escapeListMarker(line: string): string {
  const bullet = BULLET_LINE.exec(line);
  if (bullet) {
    const [, indent = "", marker = "", space = "", rest = ""] = bullet;
    return `${indent}\\${marker}${space}${rest}`;
  }
  const number = NUMBER_LINE.exec(line);
  if (number) {
    const [, indent = "", digits = "", suffix = "", space = "", rest = ""] =
      number;
    return `${indent}${digits}\\${suffix}${space}${rest}`;
  }
  return line;
}
