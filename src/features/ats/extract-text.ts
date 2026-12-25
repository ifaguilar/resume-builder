import { LINE_BREAK, PAGE_BREAK, WHITESPACE } from "#/features/ats/constants";
import type { PageText } from "#/shared/lib/pdf-text";

export function pagesToText(pages: PageText[]): string {
  return pages
    .map((page) => page.lines.join(LINE_BREAK))
    .join(LINE_BREAK + PAGE_BREAK + LINE_BREAK);
}

export function toWords(text: string): string[] {
  return text.split(WHITESPACE).filter((word) => word !== "");
}

export function pagesToWords(pages: PageText[]): string[] {
  return pages.flatMap((page) => page.lines.flatMap(toWords));
}
