import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { clearDemo } from "#/features/demo/clear-demo";
import { DEMO_STORAGE_KEY } from "#/features/demo/constants";
import { demoStorage } from "#/features/demo/demo-storage";
import { SAMPLE_DRAFT } from "#/features/demo/sample-draft";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import {
  DRAFT_BACKUP_STORAGE_KEY,
  DRAFT_STORAGE_KEY,
} from "#/features/storage/constants";
import type { Draft } from "#/features/storage/draft-format";

const REAL_STORE = {
  [DRAFT_STORAGE_KEY]: "{unreadable real draft",
  [DRAFT_BACKUP_STORAGE_KEY]: "older real draft",
};

const EDITED: Draft = {
  resume: { basics: { name: "Edited in the demo" } },
  settings: { ...DEFAULT_SETTINGS, templateId: "classic" },
};

function stubStorage(
  name: "localStorage" | "sessionStorage",
  items: Record<string, string>,
) {
  const store = new Map(Object.entries(items));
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

function blockSessionStorage() {
  vi.stubGlobal("sessionStorage", {
    getItem: blocked,
    setItem: blocked,
    removeItem: blocked,
  });
}

let local: Map<string, string>;
let session: Map<string, string>;

beforeEach(() => {
  local = stubStorage("localStorage", REAL_STORE);
  session = stubStorage("sessionStorage", {});
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("demoStorage", () => {
  it("never changes the real draft or its backup", async () => {
    await demoStorage.loadDraft();
    await demoStorage.saveDraft(EDITED);
    await demoStorage.loadDraft();
    session.set(DEMO_STORAGE_KEY, "{broken");
    await demoStorage.loadDraft();
    clearDemo();
    blockSessionStorage();
    await demoStorage.loadDraft();
    await demoStorage.saveDraft(EDITED);

    expect(Object.fromEntries(local)).toEqual(REAL_STORE);
  });

  it("opens the sample CV first", async () => {
    await expect(demoStorage.loadDraft()).resolves.toEqual(SAMPLE_DRAFT);
  });

  it("loads the last edits again", async () => {
    await expect(demoStorage.saveDraft(EDITED)).resolves.toBe("saved");
    await expect(demoStorage.loadDraft()).resolves.toEqual(EDITED);
  });

  it("opens the sample CV when the saved demo can't be read", async () => {
    session.set(DEMO_STORAGE_KEY, "{broken");
    await expect(demoStorage.loadDraft()).resolves.toEqual(SAMPLE_DRAFT);
  });

  it("opens the sample CV after it is cleared", async () => {
    await demoStorage.saveDraft(EDITED);
    clearDemo();
    await expect(demoStorage.loadDraft()).resolves.toEqual(SAMPLE_DRAFT);
  });

  it("works without saving when storage is blocked", async () => {
    blockSessionStorage();
    await expect(demoStorage.loadDraft()).resolves.toEqual(SAMPLE_DRAFT);
    await expect(demoStorage.saveDraft(EDITED)).resolves.toBe("failed");
    expect(clearDemo).not.toThrow();
  });
});
