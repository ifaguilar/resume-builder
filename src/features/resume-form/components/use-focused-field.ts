import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  function onFocusOut(event: FocusEvent) {
    if (event.relatedTarget === null) {
      onChange();
    }
  }
  document.addEventListener("focusin", onChange);
  document.addEventListener("focusout", onFocusOut);
  return () => {
    document.removeEventListener("focusin", onChange);
    document.removeEventListener("focusout", onFocusOut);
  };
}

function focusedField(): string | null {
  return (
    document.activeElement
      ?.closest("[data-field]")
      ?.getAttribute("data-field") ?? null
  );
}

function noField(): null {
  return null;
}

export function useFocusedField(): string | null {
  return useSyncExternalStore(subscribe, focusedField, noField);
}
