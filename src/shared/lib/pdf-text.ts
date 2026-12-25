import type {
  PDFDocumentProxy,
  PDFPageProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";

export type PageText = { lines: string[] };

const FIRST_PAGE = 1;
const LINE_BREAK = "\n";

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

async function readPage(page: PDFPageProxy): Promise<PageText> {
  const { items } = await page.getTextContent();
  const text = items
    .map((item) =>
      "str" in item ? item.str + (item.hasEOL ? LINE_BREAK : "") : "",
    )
    .join("");
  return {
    lines: text
      .split(LINE_BREAK)
      .map((line) => line.trim())
      .filter((line) => line !== ""),
  };
}

export function readPages(document: PDFDocumentProxy): Promise<PageText[]> {
  return mapPages(document, readPage);
}
