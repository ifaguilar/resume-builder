import { vi } from "vitest";

export function stubStorage(
  name: "localStorage" | "sessionStorage",
  items: Record<string, string> = {},
): Map<string, string> {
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

export function blockStorage(name: "localStorage" | "sessionStorage"): void {
  vi.stubGlobal(name, {
    getItem: blocked,
    setItem: blocked,
    removeItem: blocked,
  });
}
