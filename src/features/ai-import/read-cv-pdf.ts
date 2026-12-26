import { MAX_PDF_BYTES, MAX_PDF_PAGES } from "#/features/ai-import/constants";
import { failed } from "#/features/ai-import/import-problem";
import type {
  Failed,
  ImportProblem,
} from "#/features/ai-import/import-problem";
import { readLines } from "#/shared/lib/pdf-text";
import type { PdfText } from "#/shared/lib/pdf-text";
import { loadDocument } from "#/shared/lib/pdfjs";

export type CvPdf = { ok: true; bytes: Uint8Array; text: PdfText };

const PDFJS_PROBLEMS = new Map<string, ImportProblem>([
  ["PasswordException", "password"],
  ["InvalidPDFException", "broken"],
]);

function problemOf(error: unknown): ImportProblem {
  const name = error instanceof Error ? error.name : "";
  return PDFJS_PROBLEMS.get(name) ?? "unavailable";
}

async function readText(bytes: Uint8Array): Promise<PdfText | "tooManyPages"> {
  const task = await loadDocument(bytes.slice());
  try {
    const document = await task.promise;
    return document.numPages > MAX_PDF_PAGES
      ? "tooManyPages"
      : await readLines(document);
  } finally {
    await task.destroy();
  }
}

export async function readCvPdf(file: Blob): Promise<CvPdf | Failed> {
  if (file.size > MAX_PDF_BYTES) {
    return failed("tooLarge");
  }
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const text = await readText(bytes);
    return text === "tooManyPages" ? failed(text) : { ok: true, bytes, text };
  } catch (error) {
    return failed(problemOf(error));
  }
}
