import type {
  PDFDocumentLoadingTask,
  PDFWorker,
} from "pdfjs-dist/legacy/build/pdf.mjs";

type Pdfjs = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

let pdfjs: Promise<Pdfjs> | undefined;
let worker: PDFWorker | undefined;

export function loadPdfjs(): Promise<Pdfjs> {
  pdfjs ??= Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]).then(([lib, { default: workerUrl }]) => {
    lib.GlobalWorkerOptions.workerSrc = workerUrl;
    return lib;
  });
  return pdfjs;
}

export async function loadDocument(
  data: Uint8Array,
): Promise<PDFDocumentLoadingTask> {
  const lib = await loadPdfjs();
  worker ??= new lib.PDFWorker();
  return lib.getDocument({ data, worker });
}
