import type {
  PDFDocumentLoadingTask,
  PDFWorker,
} from "pdfjs-dist/legacy/build/pdf.mjs";

type Pdfjs = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

let pdfjs: Promise<Pdfjs> | undefined;
let worker: PDFWorker | undefined;

async function importPdfjs(): Promise<Pdfjs> {
  try {
    const [lib, { default: workerUrl }] = await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
    ]);
    lib.GlobalWorkerOptions.workerSrc = workerUrl;
    return lib;
  } catch (error) {
    pdfjs = undefined;
    throw error;
  }
}

export function loadPdfjs(): Promise<Pdfjs> {
  pdfjs ??= importPdfjs();
  return pdfjs;
}

export async function loadDocument(
  data: Uint8Array,
): Promise<PDFDocumentLoadingTask> {
  const lib = await loadPdfjs();
  worker ??= new lib.PDFWorker();
  return lib.getDocument({ data, worker });
}
