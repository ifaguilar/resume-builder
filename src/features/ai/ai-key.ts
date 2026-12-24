import { useSyncExternalStore } from "react";

import { AI_KEY_STORAGE_KEY } from "#/features/ai/constants";
import type { AiProvider } from "#/features/ai/providers/provider";
import { providerById } from "#/features/ai/providers/providers";
import { isRecord } from "#/shared/lib/is-record";

export type AiKey = {
  provider: AiProvider;
  key: string;
};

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

function parseAiKey(stored: string): AiKey | undefined {
  try {
    const value: unknown = JSON.parse(stored);
    if (!isRecord(value) || typeof value.key !== "string") {
      return undefined;
    }
    const provider = providerById(value.provider);
    return provider ? { provider, key: value.key } : undefined;
  } catch {
    return undefined;
  }
}

export function readAiKey(): AiKey | undefined {
  try {
    const stored = sessionStorage.getItem(AI_KEY_STORAGE_KEY);
    if (stored === null) {
      return undefined;
    }
    const aiKey = parseAiKey(stored);
    if (!aiKey) {
      sessionStorage.removeItem(AI_KEY_STORAGE_KEY);
    }
    return aiKey;
  } catch {
    return undefined;
  }
}

export function saveAiKey({ provider, key }: AiKey): "saved" | "failed" {
  try {
    sessionStorage.setItem(
      AI_KEY_STORAGE_KEY,
      JSON.stringify({ provider: provider.id, key }),
    );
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

function savedProvider(): AiProvider | undefined {
  return readAiKey()?.provider;
}

export function useAiProvider(): AiProvider | undefined {
  return useSyncExternalStore(subscribe, savedProvider);
}
