import { useMemo, useSyncExternalStore } from "react";

export function mediaQueryStore(query: string) {
  return {
    subscribe: (onChange: () => void) => {
      const list = matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    getSnapshot: () => matchMedia(query).matches,
  };
}

function serverSnapshot() {
  return false;
}

export function useMediaQuery(query: string) {
  const store = useMemo(() => mediaQueryStore(query), [query]);
  return useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    serverSnapshot,
  );
}
