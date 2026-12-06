import { useRef } from "react";
import type { ChangeEvent } from "react";

import { readImportFile } from "#/features/import/json-import";
import type { ImportResult } from "#/features/import/json-import";

export type PickedFile = { name: string; result: ImportResult };

export function useJsonFilePicker(onPick: (file: PickedFile) => void) {
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (file) {
      onPick({ name: file.name, result: await readImportFile(file) });
    }
  }

  return {
    inputRef,
    pick: () => inputRef.current?.click(),
    handleFile,
  };
}
