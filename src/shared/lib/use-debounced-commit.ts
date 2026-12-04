import { useCallback, useEffect, useRef } from "react";

import { createDebouncedSave } from "#/shared/lib/debounced-save";

type DebouncedCommit<T> = ReturnType<typeof createDebouncedSave<T>>;

export function useDebouncedCommit<T>(
  onCommit: (value: T) => void,
  delayMs: number,
): () => DebouncedCommit<T> {
  const commitRef = useRef(onCommit);
  const saverRef = useRef<DebouncedCommit<T> | null>(null);

  useEffect(() => {
    commitRef.current = onCommit;
  });

  useEffect(() => () => saverRef.current?.flush(), []);

  return useCallback(() => {
    saverRef.current ??= createDebouncedSave<T>({
      save: (value) => commitRef.current(value),
      delayMs,
    });
    return saverRef.current;
  }, [delayMs]);
}
