import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

import type { PageText } from "#/shared/lib/pdf-text";
import { readPages } from "#/shared/lib/pdf-text";

export async function withPdf<T>(
  pdf: Uint8Array,
  read: (document: PDFDocumentProxy) => Promise<T>,
): Promise<T> {
  const task = getDocument({ data: new Uint8Array(pdf) });
  try {
    return await read(await task.promise);
  } finally {
    await task.destroy();
  }
}

export function extractText(pdf: Uint8Array): Promise<PageText[]> {
  return withPdf(pdf, readPages);
}
