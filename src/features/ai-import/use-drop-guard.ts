import { useEffect } from "react";

function keepPageOpen(event: DragEvent) {
  if (!(event.target instanceof HTMLInputElement)) {
    event.preventDefault();
  }
}

export function useDropGuard() {
  useEffect(() => {
    window.addEventListener("dragover", keepPageOpen);
    window.addEventListener("drop", keepPageOpen);
    return () => {
      window.removeEventListener("dragover", keepPageOpen);
      window.removeEventListener("drop", keepPageOpen);
    };
  }, []);
}
