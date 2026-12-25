import { useSyncExternalStore } from "react";

export function getPixelRatio(): number {
  return window.devicePixelRatio;
}

export function subscribeToPixelRatio(onChange: () => void): () => void {
  const controller = new AbortController();

  function watch() {
    matchMedia(`(resolution: ${getPixelRatio()}dppx)`).addEventListener(
      "change",
      () => {
        watch();
        onChange();
      },
      { once: true, signal: controller.signal },
    );
  }

  watch();
  return () => controller.abort();
}

export function usePixelRatio(): number {
  return useSyncExternalStore(subscribeToPixelRatio, getPixelRatio);
}
