import type {
  PDFDocumentProxy,
  PDFPageProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

import { isRecord } from "#/shared/lib/is-record";

export type PageText = { lines: string[] };

export type PdfBox = {
  left: number;
  bottom: number;
  right: number;
  top: number;
};
export type PdfLine = {
  page: number;
  text: string;
  gaps: number[];
  box: PdfBox;
};
export type PdfText = { lines: PdfLine[]; links: string[] };

type PageItem = Awaited<
  ReturnType<PDFPageProxy["getTextContent"]>
>["items"][number];
type TextItem = Extract<PageItem, { str: string }>;
type Space = { at: number; width: number; height: number };

const FIRST_PAGE = 1;
const X = 4;
const Y = 5;
const SMALLEST_SPACE = 1;
const MIDDLE = 0.5;
const GAP_TO_HEIGHT = 1.2;
const GAP_TO_OTHER_SPACES = 2;

export function mapPages<T>(
  document: PDFDocumentProxy,
  read: (page: PDFPageProxy) => Promise<T>,
): Promise<T[]> {
  return Promise.all(
    Array.from({ length: document.numPages }, async (_, index) =>
      read(await document.getPage(index + FIRST_PAGE)),
    ),
  );
}

function boxOf({ transform, width, height }: TextItem): PdfBox {
  const left = Number(transform[X]);
  const bottom = Number(transform[Y]);
  return { left, bottom, right: left + width, top: bottom + height };
}

function wideGaps(spaces: Space[]): number[] {
  const widths = spaces
    .map(({ width }) => width)
    .filter((width) => width > SMALLEST_SPACE)
    .toSorted((a, b) => a - b);
  const typical = widths[Math.floor((widths.length - 1) * MIDDLE)] ?? 0;
  return spaces
    .filter(
      ({ width, height }) =>
        width > height * GAP_TO_HEIGHT &&
        (widths.length === 1 || width > typical * GAP_TO_OTHER_SPACES),
    )
    .map(({ at }) => at);
}

function readLine(items: TextItem[], page: number): PdfLine[] {
  const words = items.filter(({ str }) => str.trim() !== "");
  if (words.length === 0) {
    return [];
  }
  const text = items.map(({ str }) => str).join("");
  const indent = text.length - text.trimStart().length;
  const spaces: Space[] = [];
  let at = -indent;
  let previous: PdfBox | undefined;
  for (const item of items) {
    if (item.str.trim() !== "") {
      const box = boxOf(item);
      if (previous) {
        const width = box.left - previous.right;
        spaces.push({ at, width, height: item.height });
      }
      previous = box;
    }
    at += item.str.length;
  }
  const boxes = words.map(boxOf);
  return [
    {
      page,
      text: text.trim(),
      gaps: wideGaps(spaces),
      box: {
        left: Math.min(...boxes.map(({ left }) => left)),
        bottom: Math.min(...boxes.map(({ bottom }) => bottom)),
        right: Math.max(...boxes.map(({ right }) => right)),
        top: Math.max(...boxes.map(({ top }) => top)),
      },
    },
  ];
}

async function readPageLines(page: PDFPageProxy): Promise<PdfLine[]> {
  const { items } = await page.getTextContent();
  const lines: TextItem[][] = [[]];
  for (const item of items) {
    if ("str" in item) {
      lines.at(-1)?.push(item);
      if (item.hasEOL) {
        lines.push([]);
      }
    }
  }
  return lines.flatMap((line) => readLine(line, page.pageNumber));
}

async function readPageLinks(page: PDFPageProxy): Promise<string[]> {
  const annotations: unknown[] = await page.getAnnotations();
  return annotations.flatMap((annotation) =>
    isRecord(annotation) && typeof annotation.url === "string"
      ? [annotation.url]
      : [],
  );
}

export function readPages(document: PDFDocumentProxy): Promise<PageText[]> {
  return mapPages(document, async (page) => ({
    lines: (await readPageLines(page)).map(({ text }) => text),
  }));
}

export async function readLines(document: PDFDocumentProxy): Promise<PdfText> {
  const pages = await mapPages(document, async (page) => {
    const [lines, links] = await Promise.all([
      readPageLines(page),
      readPageLinks(page),
    ]);
    return { lines, links };
  });
  return {
    lines: pages.flatMap(({ lines }) => lines),
    links: pages.flatMap(({ links }) => links),
  };
}
