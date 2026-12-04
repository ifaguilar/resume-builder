import { describe, expect, it, vi } from "vitest";

import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import { PDF_WORKER_FAILED } from "#/features/templates/constants";
import { createPdfRenderer } from "#/features/templates/render-pdf";
import type { PdfRequest, PdfWorker } from "#/features/templates/render-pdf";

class FakeWorker extends EventTarget implements PdfWorker {
  requests: PdfRequest[] = [];
  terminate = vi.fn<() => void>();

  postMessage(request: PdfRequest) {
    this.requests.push(request);
  }

  reply(data: unknown) {
    this.dispatchEvent(new MessageEvent("message", { data }));
  }

  fail() {
    this.dispatchEvent(new Event("error"));
  }
}

function setUp() {
  const workers: FakeWorker[] = [];
  const renderer = createPdfRenderer(() => {
    const worker = new FakeWorker();
    workers.push(worker);
    return worker;
  });
  const render = () => renderer.render({}, DEFAULT_SETTINGS);
  return { workers, render };
}

function bytes(value: number) {
  return new Uint8Array([value]).buffer;
}

describe("createPdfRenderer", () => {
  it("creates the worker once, on the first render", async () => {
    const { workers, render } = setUp();
    expect(workers).toHaveLength(0);
    const first = render();
    const second = render();
    expect(workers).toHaveLength(1);
    const [worker] = workers;
    worker?.reply({ id: 0, buffer: bytes(0) });
    worker?.reply({ id: 1, buffer: bytes(1) });
    await Promise.all([first, second]);
  });

  it("routes each response to its own render, in any order", async () => {
    const { workers, render } = setUp();
    const first = render();
    const second = render();
    const [worker] = workers;
    const [firstId, secondId] = worker?.requests.map(({ id }) => id) ?? [];
    worker?.reply({ id: secondId, buffer: bytes(2) });
    worker?.reply({ id: firstId, buffer: bytes(1) });
    expect(new Uint8Array(await first)).toEqual(new Uint8Array([1]));
    expect(new Uint8Array(await second)).toEqual(new Uint8Array([2]));
  });

  it("rejects only the render whose response is an error", async () => {
    const { workers, render } = setUp();
    const failing = render();
    const working = render();
    const [worker] = workers;
    worker?.reply({ id: 0, error: "Error: layout failed" });
    worker?.reply({ id: 1, buffer: bytes(1) });
    await expect(failing).rejects.toThrow("Error: layout failed");
    await expect(working).resolves.toBeInstanceOf(ArrayBuffer);
  });

  it("ignores messages that are not responses", async () => {
    const { workers, render } = setUp();
    const pending = render();
    const [worker] = workers;
    worker?.reply("noise");
    worker?.reply({ id: 0, buffer: bytes(1) });
    await expect(pending).resolves.toBeInstanceOf(ArrayBuffer);
  });

  it("rejects every pending render and starts a new worker after a worker error", async () => {
    const { workers, render } = setUp();
    const first = render();
    const second = render();
    const [broken] = workers;
    broken?.fail();
    await expect(first).rejects.toThrow(PDF_WORKER_FAILED);
    await expect(second).rejects.toThrow(PDF_WORKER_FAILED);
    expect(broken?.terminate).toHaveBeenCalledOnce();

    const retry = render();
    expect(workers).toHaveLength(2);
    workers[1]?.reply({ id: 2, buffer: bytes(3) });
    await expect(retry).resolves.toBeInstanceOf(ArrayBuffer);
  });
});
