import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import {
  applyColorScheme,
  parseColorScheme,
  resolveColorScheme,
} from "#/features/color-scheme/color-scheme";
import { ColorSchemeContext } from "#/features/color-scheme/color-scheme-context";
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

function getServerSnapshot(): ColorScheme | null {
  return null;
}

function setScheme(scheme: ColorScheme) {
  unsavedScheme = scheme;
  try {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, scheme);
  } catch {}
  for (const listener of listeners) {
    listener();
  }
}

export function ColorSchemeProvider({ children }: { children: ReactNode }) {
  const stored = useSyncExternalStore<ColorScheme | null>(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (stored === null) {
      return undefined;
    }
    const query = matchMedia(DARK_SCHEME_QUERY);
    const apply = () =>
      applyColorScheme(resolveColorScheme(stored, query.matches));
    apply();
    if (stored !== "system") {
      return undefined;
    }
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [stored]);

  return (
    <ColorSchemeContext
      value={{ scheme: stored ?? DEFAULT_COLOR_SCHEME, setScheme }}
    >
      {children}
    </ColorSchemeContext>
  );
}
