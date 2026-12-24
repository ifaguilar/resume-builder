import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEMO_STORAGE_KEY } from "#/features/demo/constants";
import { SAMPLE_DRAFT } from "#/features/demo/sample-draft";
import {
  DRAFT_BACKUP_STORAGE_KEY,
  DRAFT_STORAGE_KEY,
} from "#/features/storage/constants";
import { routeTree } from "#/routeTree.gen";

vi.mock("#/features/editor/components/editor-page", () => ({
  EditorPage: () => null,
}));
vi.mock("#/features/demo/components/demo-page", () => ({
  DemoPage: () => null,
}));
vi.mock("#/features/ai-import/components/import-page", () => ({
  ImportPage: () => null,
}));
vi.mock("#/features/landing/components/landing-page", () => ({
  LandingPage: () => null,
}));

const ORIGIN = "http://localhost";

function stubStorage(name: "localStorage" | "sessionStorage") {
  const store = new Map<string, string>();
  vi.stubGlobal(name, {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
  return store;
}

function draftText(name: string): string {
  return JSON.stringify({ version: 1, resume: { basics: { name } } });
}

function openAt(path: string) {
  const router = createRouter({
    routeTree,
    origin: ORIGIN,
    isServer: false,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  return {
    router,
    draft: () => router.state.matches.at(-1)?.loaderData,
  };
}

let local: Map<string, string>;
let session: Map<string, string>;

beforeEach(() => {
  local = stubStorage("localStorage");
  session = stubStorage("sessionStorage");
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("document", { documentElement: {} });
  vi.stubGlobal("window", {
    origin: ORIGIN,
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
    scrollTo: vi.fn<() => void>(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("/editor", () => {
  it("keeps the loaded draft when the step changes", async () => {
    local.set(DRAFT_STORAGE_KEY, draftText("First"));
    const { router, draft } = openAt("/editor");
    await router.load();
    local.set(DRAFT_STORAGE_KEY, draftText("Second"));
    await router.navigate({
      to: "/editor",
      search: { view: "edit", step: "summary" },
    });

    expect(draft()).toMatchObject({ resume: { basics: { name: "First" } } });
  });

  it("loads the newest draft after leaving and coming back", async () => {
    local.set(DRAFT_STORAGE_KEY, draftText("First"));
    const { router, draft } = openAt("/editor");
    await router.load();
    local.set(DRAFT_STORAGE_KEY, draftText("Second"));
    await router.navigate({ to: "/" });
    await router.navigate({
      to: "/editor",
      search: { view: "edit", step: "personal" },
    });

    expect(draft()).toMatchObject({ resume: { basics: { name: "Second" } } });
  });
});

describe("/editor/import", () => {
  it("opens over the editor without loading the draft again", async () => {
    local.set(DRAFT_STORAGE_KEY, draftText("First"));
    const { router } = openAt("/editor");
    await router.load();
    local.set(DRAFT_STORAGE_KEY, draftText("Second"));
    await router.navigate({
      to: "/editor/import",
      search: { view: "edit", step: "personal" },
    });

    const [editor, page] = router.state.matches.slice(-2);
    expect(page?.routeId).toBe("/_editor/editor/import");
    expect(editor?.loaderData).toMatchObject({
      resume: { basics: { name: "First" } },
    });
  });

  it("doesn't exist in the demo", async () => {
    const { router } = openAt("/demo/import");
    await router.load();

    expect(
      router.state.matches.some(({ routeId }) => routeId.includes("import")),
    ).toBe(false);
  });
});

describe("/demo", () => {
  it("leaves an unreadable real draft and its backup as they are", async () => {
    local.set(DRAFT_STORAGE_KEY, "{unreadable real draft");
    local.set(DRAFT_BACKUP_STORAGE_KEY, "older real draft");
    const before = Object.fromEntries(local);
    const { router, draft } = openAt("/demo");
    await router.load();

    expect(draft()).toEqual(SAMPLE_DRAFT);
    expect(Object.fromEntries(local)).toEqual(before);
  });

  it("loads the newest demo edits after leaving and coming back", async () => {
    const { router, draft } = openAt("/demo");
    await router.load();
    session.set(DEMO_STORAGE_KEY, draftText("Edited"));
    await router.navigate({ to: "/" });
    await router.navigate({
      to: "/demo",
      search: { view: "edit", step: "personal" },
    });

    expect(draft()).toMatchObject({ resume: { basics: { name: "Edited" } } });
  });
});
