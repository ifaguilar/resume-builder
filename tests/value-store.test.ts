import { describe, expect, it, vi } from "vitest";

import { createValueStore } from "#/shared/lib/value-store";

describe("createValueStore", () => {
  it("starts with the initial value and returns what was set", () => {
    const store = createValueStore("idle");
    expect(store.getSnapshot()).toBe("idle");
    store.set("saving");
    expect(store.getSnapshot()).toBe("saving");
  });

  it("notifies subscribers once per change", () => {
    const store = createValueStore("idle");
    const listener = vi.fn<() => void>();
    store.subscribe(listener);
    store.set("saving");
    store.set("saved");
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("does not notify when the value is the same", () => {
    const store = createValueStore("idle");
    const listener = vi.fn<() => void>();
    store.subscribe(listener);
    store.set("idle");
    expect(listener).not.toHaveBeenCalled();
  });

  it("stops notifying after unsubscribing", () => {
    const store = createValueStore("idle");
    const listener = vi.fn<() => void>();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.set("saving");
    expect(listener).not.toHaveBeenCalled();
  });
});
