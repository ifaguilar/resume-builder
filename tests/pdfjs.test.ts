import { expect, it, vi } from "vitest";

import { loadPdfjs } from "#/shared/lib/pdfjs";

const WORKER_URL = "/pdf.worker.mjs";

const download = vi.hoisted(() => ({ fails: true }));

vi.mock("pdfjs-dist/legacy/build/pdf.mjs", () => ({
  GlobalWorkerOptions: {
    set workerSrc(_url: string) {
      if (download.fails) {
        throw new Error("Failed to fetch");
      }
    },
  },
}));
vi.mock("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url", () => ({
  default: WORKER_URL,
}));

it("loads pdf.js again after a failed load, then keeps it", async () => {
  await expect(loadPdfjs()).rejects.toThrow("Failed to fetch");

  download.fails = false;
  const loaded = loadPdfjs();
  await expect(loaded).resolves.toBeDefined();
  expect(loadPdfjs()).toBe(loaded);
});
