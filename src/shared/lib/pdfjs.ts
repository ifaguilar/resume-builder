import type {
  PDFDocumentLoadingTask,
  PDFWorker,
} from "pdfjs-dist/legacy/build/pdf.mjs";

// The legacy build: the modern one calls Math.sumPrecise,
// Map.getOrInsertComputed and other new APIs without a fallback, so it needs
// Chrome 147, Firefox 144 and Safari 26.2, and iPhones held at iOS 18 can't
// run it.
type Pdfjs = typeof import("pdfjs-dist/legacy/build/pdf.mjs");

let pdfjs: Promise<Pdfjs> | undefined;
let worker: PDFWorker | undefined;

export function loadPdfjs(): Promise<Pdfjs> {
  pdfjs ??= Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    // A static `?url` import reads to oxlint as the worker module itself,
    // which has no default export.
    import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
  ]).then(([lib, { default: workerUrl }]) => {
    lib.GlobalWorkerOptions.workerSrc = workerUrl;
    return lib;
  });
  return pdfjs;
}

// Every document shares one worker: without it, getDocument starts a worker
// and destroying the task ends it, so each update loaded the worker again.
export async function loadDocument(
  data: Uint8Array,
): Promise<PDFDocumentLoadingTask> {
  const lib = await loadPdfjs();
  worker ??= new lib.PDFWorker();
  return lib.getDocument({ data, worker });
}
