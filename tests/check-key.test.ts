import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkKey } from "#/features/ai/check-key";
import {
  GEMINI_KEY_HEADER,
  GEMINI_ORIGIN,
  KEY_CHECK_TIMEOUT_MS,
} from "#/features/ai/constants";

const KEY = "made-up-key-123";

const fetchMock = vi.fn<typeof fetch>();
function never(): AbortSignal {
  return new AbortController().signal;
}

function answer(status: number, error?: Record<string, unknown>) {
  fetchMock.mockResolvedValue(Response.json({ error }, { status }));
}

function hangUntilAborted() {
  fetchMock.mockImplementation(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () =>
          reject(new DOMException("Aborted", "AbortError")),
        );
      }),
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("checkKey", () => {
  it("accepts a key Google answers", async () => {
    answer(200);
    await expect(checkKey(KEY, never())).resolves.toBe("valid");
  });

  it.each([
    [
      400,
      {
        status: "INVALID_ARGUMENT",
        details: [{ locale: "en-US" }, { reason: "API_KEY_INVALID" }],
      },
      "wrong",
    ],
    [400, { status: "FAILED_PRECONDITION" }, "noPermission"],
    [400, { status: "INVALID_ARGUMENT" }, "unavailable"],
    [400, undefined, "unavailable"],
    [401, { status: "UNAUTHENTICATED" }, "inactive"],
    [402, { status: "RESOURCE_EXHAUSTED" }, "noCredit"],
    [403, { status: "PERMISSION_DENIED" }, "noPermission"],
    [404, { status: "NOT_FOUND" }, "unavailable"],
    [429, { status: "RESOURCE_EXHAUSTED" }, "unavailable"],
    [500, { status: "INTERNAL" }, "unavailable"],
    [503, { status: "UNAVAILABLE" }, "unavailable"],
  ])("reads a %i with %o as %s", async (status, error, problem) => {
    answer(status, error);
    await expect(checkKey(KEY, never())).resolves.toBe(problem);
  });

  it.each([
    [400, "unavailable"],
    [401, "inactive"],
  ])("reads a %i with a broken body as %s", async (status, problem) => {
    fetchMock.mockResolvedValue(new Response("<html>", { status }));
    await expect(checkKey(KEY, never())).resolves.toBe(problem);
  });

  it("tells no connection apart", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(checkKey(KEY, never())).resolves.toBe("offline");
  });

  it("gives up when Google takes too long", async () => {
    vi.useFakeTimers();
    hangUntilAborted();
    const check = checkKey(KEY, never());
    await vi.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS);
    await expect(check).resolves.toBe("unavailable");
  });

  it("stops when it is cancelled", async () => {
    hangUntilAborted();
    const page = new AbortController();
    const check = checkKey(KEY, page.signal);
    page.abort();
    await expect(check).resolves.toBe("cancelled");
  });

  it("sends the key to Google in a header and nowhere else", async () => {
    answer(200);
    await checkKey(KEY, never());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    if (typeof url !== "string") {
      throw new Error("Expected a URL");
    }
    expect(url).not.toContain(KEY);
    expect(new URL(url).origin).toBe(GEMINI_ORIGIN);
    expect(new Headers(init?.headers).get(GEMINI_KEY_HEADER)).toBe(KEY);
    expect(init?.body).toBeUndefined();
    expect(init?.credentials).toBe("omit");
    expect(init?.redirect).toBe("error");
  });

  it("never logs or returns what Google or the browser says", async () => {
    const logs = (["log", "info", "warn", "error", "debug"] as const).map(
      (method) => vi.spyOn(console, method).mockImplementation(() => {}),
    );
    answer(403, { message: `Key ${KEY} was reported as leaked` });
    const refused = await checkKey(KEY, never());
    fetchMock.mockRejectedValue(new TypeError(`Bad header ${KEY}`));
    const failed = await checkKey(KEY, never());

    expect([refused, failed].join(" ")).not.toContain(KEY);
    for (const log of logs) {
      expect(log).not.toHaveBeenCalled();
    }
  });

  it.each(["", "two words", "line\nbreak", "clé", "•••••"])(
    "calls %j wrong without asking Google",
    async (key) => {
      await expect(checkKey(key, never())).resolves.toBe("wrong");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
