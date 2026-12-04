import { useState } from "react";

import {
  createKeys,
  insertItems,
  moveItem,
  removeItem,
  syncKeys,
} from "#/features/resume-form/list-keys";

export function useListKeys(length: number) {
  const [keys, setKeys] = useState<readonly number[]>(() => createKeys(length));

  const synced = syncKeys(keys, length);
  if (synced !== keys) {
    setKeys(synced);
  }

  return {
    keys: synced,
    insert: (index: number, count = 1): readonly number[] => {
      const created = createKeys(count);
      setKeys((current) => insertItems(current, index, created));
      return created;
    },
    remove: (index: number) => setKeys((current) => removeItem(current, index)),
    move: (from: number, to: number) =>
      setKeys((current) => moveItem(current, from, to)),
    keep: (indexes: readonly number[]) =>
      setKeys((current) =>
        current.filter((_, index) => indexes.includes(index)),
      ),
  };
}
