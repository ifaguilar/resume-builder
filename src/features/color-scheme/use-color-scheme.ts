import { useEffect, useSyncExternalStore } from "react";

import {
  applyColorScheme,
  parseColorScheme,
  resolveColorScheme,
} from "#/features/color-scheme/color-scheme";
import {
  COLOR_SCHEME_STORAGE_KEY,
  DARK_SCHEME_QUERY,
  DEFAULT_COLOR_SCHEME,
} from "#/features/color-scheme/constants";
import type { ColorScheme } from "#/features/color-scheme/constants";

const listeners = new Set<() => void>();
let unsavedScheme: ColorScheme | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): ColorScheme {
  try {
    return parseColorScheme(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY));
  } catch {
    return unsavedScheme ?? DEFAULT_COLOR_SCHEME;
  }
}

export function setColorScheme(scheme: ColorScheme) {
  unsavedScheme = scheme;
  try {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
  } catch {}
  for (const listener of listeners) {
    listener();
  }
}

export function useColorScheme(): ColorScheme {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function useApplyColorScheme() {
  const scheme = useColorScheme();

  useEffect(() => {
    const query = matchMedia(DARK_SCHEME_QUERY);
    const apply = () =>
      applyColorScheme(resolveColorScheme(scheme, query.matches));
    apply();
    if (scheme !== "system") {
      return undefined;
    }
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [scheme]);
}
