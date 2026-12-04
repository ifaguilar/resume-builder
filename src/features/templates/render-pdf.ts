import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { PDF_WORKER_FAILED } from "#/features/templates/constants";
import { isRecord } from "#/shared/lib/is-record";

export type PdfRequest = { id: number; resume: Resume; settings: Settings };

export type PdfResponse =
  | { id: number; buffer: ArrayBuffer }
  | { id: number; error: string };

export type PdfWorker = EventTarget & {
  postMessage: (
    request: PdfRequest,
    options: StructuredSerializeOptions,
  ) => void;
  terminate: () => void;
};

type Pending = {
  resolve: (buffer: ArrayBuffer) => void;
  reject: (error: Error) => void;
};

function isPdfResponse(value: unknown): value is PdfResponse {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    (value.buffer instanceof ArrayBuffer || typeof value.error === "string")
  );
}

export function createPdfRenderer(createWorker: () => PdfWorker) {
  let worker: PdfWorker | undefined;
  let nextId = 0;
  const pending = new Map<number, Pending>();

  function start(): PdfWorker {
    const created = createWorker();
    created.addEventListener("message", (event) => {
      if (!(event instanceof MessageEvent) || !isPdfResponse(event.data)) {
        return;
      }
      const response = event.data;
      const request = pending.get(response.id);
      if (!request) {
        return;
      }
      pending.delete(response.id);
      if ("buffer" in response) {
        request.resolve(response.buffer);
      } else {
        request.reject(new Error(response.error));
      }
    });
    created.addEventListener("error", () => {
      created.terminate();
      if (worker === created) {
        worker = undefined;
      }
      for (const request of pending.values()) {
        request.reject(new Error(PDF_WORKER_FAILED));
      }
      pending.clear();
    });
    return created;
  }

  function render(resume: Resume, settings: Settings): Promise<ArrayBuffer> {
    worker ??= start();
    const target = worker;
    const id = nextId;
    nextId += 1;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      target.postMessage({ id, resume, settings }, { transfer: [] });
    });
  }

  return { render };
}

export const { render: renderPdf } = createPdfRenderer(
  () =>
    new Worker(new URL("./pdf-worker.tsx", import.meta.url), {
      type: "module",
    }),
);
