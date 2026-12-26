import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { askAi } from "#/features/ai-import/ask-ai";
import { CLAUDE } from "#/features/ai/providers/claude";
import { GEMINI } from "#/features/ai/providers/gemini";
import { OPENAI } from "#/features/ai/providers/openai";
import type { AiProvider } from "#/features/ai/providers/provider";
import { answerWith } from "#tests/ai-answer";
import { FAKED_AI } from "#tests/faked-ai";

vi.mock("#/features/ai-import/constants", async (load) => ({
  ...(await load<typeof import("#/features/ai-import/constants")>()),
  ANSWER_TIMEOUT_MS: 50,
}));

const KEY = "made-up-key-123";
const CV_TEXT = "Ana Torres";
const PDF = new TextEncoder().encode(CV_TEXT);

const fetchMock = vi.fn<typeof fetch>();

function ask(provider: AiProvider, signal = new AbortController().signal) {
  return askAi(PDF, { provider, key: KEY }, signal);
}

function hangUntilAborted() {
  fetchMock.mockImplementation(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        const { signal } = init ?? {};
        signal?.addEventListener("abort", () => reject(signal.reason));
      }),
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("an error from the provider", () => {
  it.each([
    [CLAUDE, 401, { message: "invalid x-api-key" }, "wrong"],
    [CLAUDE, 402, { type: "billing_error" }, "noCredit"],
    [
      CLAUDE,
      400,
      { message: "You have reached your specified API usage limits." },
      "spendingLimit",
    ],
    [
      CLAUDE,
      400,
      {
        message: "You have reached your specified workspace API usage limits.",
      },
      "spendingLimit",
    ],
    [
      CLAUDE,
      429,
      { details: { error_code: "enforced_spend_limit_reached" } },
      "spendingLimit",
    ],
    [CLAUDE, 429, { type: "rate_limit_error" }, "limit"],
    [CLAUDE, 529, { type: "overloaded_error" }, "busy"],
    [CLAUDE, 400, { message: "Schema is too complex" }, "unavailable"],
    [GEMINI, 429, { code: "quota_exceeded" }, "dailyLimit"],
    [GEMINI, 429, { code: "rate_limit_exceeded" }, "limit"],
    [GEMINI, 503, { code: "service_unavailable" }, "busy"],
    [OPENAI, 401, { code: "invalid_api_key" }, "wrong"],
    [OPENAI, 429, { code: "credit_balance_exhausted" }, "noCredit"],
    [OPENAI, 429, { code: "project_spend_limit_exceeded" }, "spendingLimit"],
    [
      OPENAI,
      429,
      { code: "organization_usage_limit_exceeded" },
      "spendingLimit",
    ],
    [OPENAI, 429, { code: "slow_down" }, "limit"],
    [OPENAI, 503, { code: "server_is_overloaded" }, "busy"],
    [OPENAI, 500, { type: "server_error" }, "unavailable"],
  ])("$id: %i with %o is %s", async (provider, status, error, problem) => {
    fetchMock.mockResolvedValue(Response.json({ error }, { status }));
    await expect(ask(provider)).resolves.toEqual({ ok: false, problem });
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  it("reads the list Gemini wraps a wrong key in", async () => {
    const error = { details: [{ reason: "API_KEY_INVALID" }] };
    fetchMock.mockResolvedValue(Response.json([{ error }], { status: 400 }));
    await expect(ask(GEMINI)).resolves.toMatchObject({ problem: "wrong" });
  });
});

describe.each(FAKED_AI)("$provider.name", ({ provider, reply }) => {
  const complete = JSON.stringify(answerWith({}));

  it.each([
    ["cut off", reply('{"basics":{"na', "cutOff"), "cutOff"],
    ["empty", reply(""), "unreadable"],
    [
      "with a field of its own",
      reply(JSON.stringify({ ...answerWith({}), note: CV_TEXT })),
      "unreadable",
    ],
    [
      "in another shape",
      reply(JSON.stringify({ hello: CV_TEXT })),
      "unreadable",
    ],
  ])("an answer %s is %s", async (_name, body, problem) => {
    fetchMock.mockResolvedValue(Response.json(body));
    await expect(ask(provider)).resolves.toEqual({ ok: false, problem });
  });

  it("takes an error page without JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }));
    await expect(ask(provider)).resolves.toMatchObject({
      problem: "unavailable",
    });
  });

  it("names a lost connection", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(ask(provider)).resolves.toMatchObject({ problem: "offline" });
  });

  it("stops waiting after the time limit", async () => {
    hangUntilAborted();
    await expect(ask(provider)).resolves.toMatchObject({
      problem: "tookTooLong",
    });
  });

  it("stops when the visitor cancels", async () => {
    hangUntilAborted();
    const visitor = new AbortController();
    const result = ask(provider, visitor.signal);
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    visitor.abort();
    await expect(result).resolves.toEqual({ ok: false, problem: "cancelled" });
  });

  it("never logs or returns the key, the CV or the provider's words", async () => {
    const logs = (["log", "info", "warn", "error", "debug"] as const).map(
      (level) => vi.spyOn(console, level),
    );
    fetchMock.mockResolvedValue(
      Response.json(
        { error: { message: `Incorrect API key: ${KEY}` } },
        { status: 401 },
      ),
    );
    const refused = JSON.stringify(await ask(provider));
    fetchMock.mockResolvedValue(Response.json(reply(complete)));
    await ask(provider);

    expect(refused).not.toContain(KEY);
    expect(refused).not.toContain(CV_TEXT);
    for (const log of logs) {
      expect(log).not.toHaveBeenCalled();
    }
  });
});

it.each(FAKED_AI.filter(({ provider }) => provider.id !== "gemini"))(
  "$provider.name can decline",
  async ({ provider, reply }) => {
    fetchMock.mockResolvedValue(Response.json(reply("No", "refused")));
    await expect(ask(provider)).resolves.toMatchObject({ problem: "refused" });
  },
);
