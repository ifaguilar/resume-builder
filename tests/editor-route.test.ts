import { createMemoryHistory, createRouter } from "@tanstack/react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DRAFT_STORAGE_KEY } from "#/features/storage/constants";
import { routeTree } from "#/routeTree.gen";

vi.mock("#/features/editor/components/editor-page", () => ({
  EditorPage: () => null,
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

beforeEach(() => {
  local = stubStorage("localStorage");
  stubStorage("sessionStorage");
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
