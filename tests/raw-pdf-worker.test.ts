import { describe, expect, it } from "vitest";

import {
  PDF_WORKER_PATH,
  isRawWorkerRequest,
} from "#/shared/lib/raw-pdf-worker";

const WORKER_URL = `/node_modules/.pnpm/pdfjs-dist@6.5.438/node_modules/${PDF_WORKER_PATH}`;

describe("isRawWorkerRequest", () => {
  it("matches the worker URL that pdf.js loads", () => {
    expect(isRawWorkerRequest(WORKER_URL)).toBe(true);
  });

  it.each(["?url", "?import", "?t=123"])(
    "leaves the worker URL with %s to Vite",
    (query) => {
      expect(isRawWorkerRequest(WORKER_URL + query)).toBe(false);
    },
  );

  it("leaves other modules and missing URLs to Vite", () => {
    expect(
      isRawWorkerRequest(
        "/node_modules/.pnpm/pdfjs-dist@6.5.438/node_modules/pdfjs-dist/legacy/build/pdf.mjs",
      ),
    ).toBe(false);
    expect(isRawWorkerRequest(undefined)).toBe(false);
  });
});
