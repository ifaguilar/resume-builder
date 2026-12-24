import { useSyncExternalStore } from "react";

import { AI_KEY_STORAGE_KEY } from "#/features/ai/constants";

const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function readAiKey(): string | undefined {
  try {
    return sessionStorage.getItem(AI_KEY_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function saveAiKey(key: string): "saved" | "failed" {
  try {
    sessionStorage.setItem(AI_KEY_STORAGE_KEY, key);
  } catch {
    return "failed";
  }
  notify();
  return "saved";
}

export function removeAiKey(): void {
  try {
    sessionStorage.removeItem(AI_KEY_STORAGE_KEY);
  } catch {
    return;
  }
  notify();
}

function hasAiKey(): boolean {
  return readAiKey() !== undefined;
}

export function useHasAiKey(): boolean {
  return useSyncExternalStore(subscribe, hasAiKey);
}
