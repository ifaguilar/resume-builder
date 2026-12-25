import type {
  PDFDocumentLoadingTask,
  PDFWorker,
} from "pdfjs-dist/legacy/build/pdf.mjs";

type Pdfjs = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

const WORKER_URL = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).href;
const RENDERER_URL = new URL(
  "pdfjs-dist/legacy/build/pdf.renderer.min.mjs",
  import.meta.url,
).href;

let pdfjs: Promise<Pdfjs> | undefined;
let worker: PDFWorker | undefined;

async function importPdfjs(): Promise<Pdfjs> {
  try {
    const lib = await import("pdfjs-dist/legacy/build/pdf.mjs");
    lib.GlobalWorkerOptions.workerSrc = WORKER_URL;
    lib.GlobalWorkerOptions.rendererSrc = RENDERER_URL;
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
