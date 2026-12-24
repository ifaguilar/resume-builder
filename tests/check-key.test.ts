import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { checkKey } from "#/features/ai/check-key";
import { KEY_CHECK_TIMEOUT_MS } from "#/features/ai/constants";
import { CLAUDE } from "#/features/ai/providers/claude";
import { GEMINI } from "#/features/ai/providers/gemini";
import { OPENAI } from "#/features/ai/providers/openai";
import { AI_PROVIDERS } from "#/features/ai/providers/providers";

const KEY = "made-up-key-123";
const KEYS = {
  claude: "sk-ant-made-up-key-123",
  gemini: "AIzaMadeUpKey123",
  geminiNew: "AQ.made-up-key-123",
  openai: "sk-made-up-key-123",
};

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

describe("what each provider's answer means", () => {
  it.each([
    [
      400,
      { message: "must include the anthropic-workspace-id header" },
      "noWorkspace",
    ],
    [400, { type: "invalid_request_error" }, "unavailable"],
    [401, { message: "invalid x-api-key" }, "wrong"],
    [
      401,
      { message: "CORS requests are not allowed for this Organization" },
      "browserBlocked",
    ],
    [402, { type: "billing_error" }, "noCredit"],
    [403, { type: "permission_error" }, "noPermission"],
    [404, { type: "not_found_error" }, "noPermission"],
    [429, { type: "rate_limit_error" }, "unavailable"],
    [529, { type: "overloaded_error" }, "unavailable"],
  ])("Claude: a %i with %o is %s", async (status, error, problem) => {
    answer(status, error);
    await expect(checkKey(CLAUDE, KEY, never())).resolves.toBe(problem);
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
    [503, { status: "UNAVAILABLE" }, "unavailable"],
  ])("Gemini: a %i with %o is %s", async (status, error, problem) => {
    answer(status, error);
    await expect(checkKey(GEMINI, KEY, never())).resolves.toBe(problem);
  });

  it.each([
    [401, { code: "invalid_api_key" }, "wrong"],
    [401, { code: null }, "noPermission"],
    [403, { code: "unsupported_country" }, "noPermission"],
    [404, { code: "model_not_found" }, "noPermission"],
    [429, { code: "credit_balance_exhausted" }, "noCredit"],
    [429, { code: null, type: "insufficient_quota" }, "noCredit"],
    [429, { code: "slow_down", type: "rate_limit_error" }, "unavailable"],
    [503, { code: "server_is_overloaded" }, "unavailable"],
  ])("OpenAI: a %i with %o is %s", async (status, error, problem) => {
    answer(status, error);
    await expect(checkKey(OPENAI, KEY, never())).resolves.toBe(problem);
  });
});

describe.each(AI_PROVIDERS)("checking a $name key", (provider) => {
  it("accepts a key the provider answers", async () => {
    answer(200);
    await expect(checkKey(provider, KEY, never())).resolves.toBe("valid");
  });

  it("survives an answer that isn't JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 500 }));
    await expect(checkKey(provider, KEY, never())).resolves.toBe("unavailable");
  });

  it("sends the key once, to that provider, in a header only", async () => {
    answer(200);
    await checkKey(provider, KEY, never());

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    if (typeof url !== "string") {
      throw new Error("Expected a URL");
    }
    expect(url).not.toContain(KEY);
    expect(new URL(url).origin).toBe(new URL(provider.baseUrl).origin);
    expect([...new Headers(init?.headers).values()].join(" ")).toContain(KEY);
    expect(init?.body).toBeUndefined();
    expect(init?.credentials).toBe("omit");
    expect(init?.redirect).toBe("error");
  });

  it("never logs or returns the key", async () => {
    const logs = (["log", "info", "warn", "error", "debug"] as const).map(
      (method) => vi.spyOn(console, method).mockImplementation(() => {}),
    );
    answer(403, { message: `Key ${KEY} was reported as leaked` });
    const refused = await checkKey(provider, KEY, never());
    fetchMock.mockRejectedValue(new TypeError(`Bad header ${KEY}`));
    const failed = await checkKey(provider, KEY, never());

    expect([refused, failed].join(" ")).not.toContain(KEY);
    for (const log of logs) {
      expect(log).not.toHaveBeenCalled();
    }
  });
});

describe("a key of another provider", () => {
  it.each([
    [CLAUDE, KEYS.gemini],
    [CLAUDE, KEYS.geminiNew],
    [CLAUDE, KEYS.openai],
    [GEMINI, KEYS.claude],
    [GEMINI, KEYS.openai],
    [OPENAI, KEYS.claude],
    [OPENAI, KEYS.gemini],
  ])("is never sent to $name: %s", async (provider, key) => {
    await expect(checkKey(provider, key, never())).resolves.toBe(
      "otherProvider",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [CLAUDE, KEYS.claude],
    [GEMINI, KEYS.gemini],
    [GEMINI, KEYS.geminiNew],
    [OPENAI, KEYS.openai],
  ])("is not mistaken for $name's own: %s", async (provider, key) => {
    answer(200);
    await expect(checkKey(provider, key, never())).resolves.toBe("valid");
  });
});

describe("checkKey", () => {
  it("tells no connection apart", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(checkKey(CLAUDE, KEY, never())).resolves.toBe("offline");
  });

  it("gives up when the provider takes too long", async () => {
    vi.useFakeTimers();
    hangUntilAborted();
    const check = checkKey(CLAUDE, KEY, never());
    await vi.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS);
    await expect(check).resolves.toBe("unavailable");
  });

  it("stops when it is cancelled", async () => {
    hangUntilAborted();
    const page = new AbortController();
    const check = checkKey(CLAUDE, KEY, page.signal);
    page.abort();
    await expect(check).resolves.toBe("cancelled");
  });

  it.each(["", "two words", "line\nbreak", "clé", "•••••"])(
    "calls %j wrong without sending it",
    async (key) => {
      await expect(checkKey(CLAUDE, key, never())).resolves.toBe("wrong");
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );
});
