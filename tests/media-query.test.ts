import { afterEach, describe, expect, it, vi } from "vitest";

import { mediaQueryStore } from "#/shared/lib/use-media-query";

function stubMatchMedia(initial: boolean) {
  const listeners = new Set<() => void>();
  const state = { matches: initial };
  vi.stubGlobal("matchMedia", (query: string) => ({
    media: query,
    get matches() {
      return state.matches;
    },
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener);
    },
  }));
  return {
    listeners,
    change(matches: boolean) {
      state.matches = matches;
      for (const listener of listeners) {
        listener();
      }
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("mediaQueryStore", () => {
  it("reads whether the query matches", () => {
    stubMatchMedia(true);
    expect(mediaQueryStore("(min-width: 64rem)").getSnapshot()).toBe(true);
  });

  it("follows a change and stops after unsubscribing", () => {
    const media = stubMatchMedia(false);
    const store = mediaQueryStore("(min-width: 64rem)");
    const onChange = vi.fn<() => void>();
    const unsubscribe = store.subscribe(onChange);

    media.change(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot()).toBe(true);

    unsubscribe();
    media.change(false);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(media.listeners.size).toBe(0);
  });
});
