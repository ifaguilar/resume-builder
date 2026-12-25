import { readSource } from "#/features/fact-check/source-text";
import type { PdfText } from "#/shared/lib/pdf-text";

const LINE_HEIGHT = 12;
const PAGE_TOP = 800;

export function pdfOf(...texts: string[]): PdfText {
  return {
    links: [],
    lines: texts.map((text, index) => ({
      page: 1,
      text,
      gaps: [],
      box: {
        left: 40,
        right: 500,
        top: PAGE_TOP - index * LINE_HEIGHT,
        bottom: PAGE_TOP - index * LINE_HEIGHT - LINE_HEIGHT + 2,
      },
    })),
  };
}

export function sourceOf(...texts: string[]) {
  return readSource(pdfOf(...texts));
}
