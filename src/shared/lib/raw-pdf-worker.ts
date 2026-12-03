import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

import type { Plugin } from "vite";

export const PDF_WORKER_PATH = "pdfjs-dist/legacy/build/pdf.worker.min.mjs";

export function isRawWorkerRequest(url: string | undefined): boolean {
  return url?.endsWith(PDF_WORKER_PATH) ?? false;
}

export function rawPdfWorker(): Plugin {
  const file = createRequire(import.meta.url).resolve(PDF_WORKER_PATH);
  return {
    name: "raw-pdf-worker",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!isRawWorkerRequest(req.url)) {
          next();
          return;
        }
        readFile(file).then((code) => {
          res.setHeader("Content-Type", "text/javascript");
          res.end(code);
        }, next);
      });
    },
  };
}
