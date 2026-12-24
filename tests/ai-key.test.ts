import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { readAiKey, removeAiKey, saveAiKey } from "#/features/ai/ai-key";
import { AI_KEY_STORAGE_KEY } from "#/features/ai/constants";
import { CLAUDE } from "#/features/ai/providers/claude";
import { AI_PROVIDERS } from "#/features/ai/providers/providers";
import { clearDemo } from "#/features/demo/clear-demo";
import { demoStorage } from "#/features/demo/demo-storage";
import { SAMPLE_DRAFT } from "#/features/demo/sample-draft";
import { toJson } from "#/features/export/json-export";
import { storage } from "#/features/storage/storage";

const KEY = "made-up-key-123";
const SAVED = { provider: CLAUDE, key: KEY };
const STORED = JSON.stringify({ provider: "claude", key: KEY });

function stubStorage(name: "localStorage" | "sessionStorage") {
  const store = new Map<string, string>();
  vi.stubGlobal(name, {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
  return store;
}

function blocked(): never {
  throw new DOMException("blocked", "SecurityError");
}

let local: Map<string, string>;
let session: Map<string, string>;

beforeEach(() => {
  local = stubStorage("localStorage");
  session = stubStorage("sessionStorage");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the AI key", () => {
  it("is kept in sessionStorage only", () => {
    expect(saveAiKey(SAVED)).toBe("saved");
    expect(readAiKey()).toEqual(SAVED);
    expect([...session]).toEqual([[AI_KEY_STORAGE_KEY, STORED]]);
    expect(local.size).toBe(0);
  });

  it.each(AI_PROVIDERS)("comes back with its provider: $name", (provider) => {
    saveAiKey({ provider, key: KEY });
    expect(readAiKey()).toEqual({ provider, key: KEY });
  });

  it.each([
    ["a bare key from before", KEY],
    ["an unknown provider", JSON.stringify({ provider: "other", key: KEY })],
    ["no provider", JSON.stringify({ key: KEY })],
    ["no key", JSON.stringify({ provider: "claude" })],
  ])("is deleted when it is %s", (_name, stored) => {
    session.set(AI_KEY_STORAGE_KEY, stored);
    expect(readAiKey()).toBeUndefined();
    expect(session.size).toBe(0);
  });

  it("is gone after it is removed", () => {
    saveAiKey(SAVED);
    removeAiKey();
    expect(readAiKey()).toBeUndefined();
    expect(session.size).toBe(0);
  });

  it("is forgotten with the tab's storage", () => {
    saveAiKey(SAVED);
    session.clear();
    expect(readAiKey()).toBeUndefined();
  });

  it("says so when storage is blocked", () => {
    vi.stubGlobal("sessionStorage", {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
    expect(saveAiKey(SAVED)).toBe("failed");
    expect(readAiKey()).toBeUndefined();
    expect(removeAiKey).not.toThrow();
  });

  it("never reaches the saved draft or the exported JSON", async () => {
    saveAiKey(SAVED);
    await storage.saveDraft(SAMPLE_DRAFT);
    expect([...local.values()].join("\n")).not.toContain(KEY);
    expect(toJson(SAMPLE_DRAFT.resume, SAMPLE_DRAFT.settings)).not.toContain(
      KEY,
    );
  });

  it("is left alone by the demo", async () => {
    saveAiKey(SAVED);
    const draft = await demoStorage.loadDraft();
    await demoStorage.saveDraft(draft ?? SAMPLE_DRAFT);
    clearDemo();
    expect(JSON.stringify(draft)).not.toContain(KEY);
    expect([...session]).toEqual([[AI_KEY_STORAGE_KEY, STORED]]);
  });
});
