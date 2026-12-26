import { useEffect, useRef, useState } from "react";

import type { ImportedCv } from "#/features/ai-import/import-cv";
import { failed } from "#/features/ai-import/import-problem";
import type { Failed, ShownProblem } from "#/features/ai-import/import-problem";
import { pickedFile } from "#/features/ai-import/picked-file";
import { readAiKey } from "#/features/ai/ai-key";
import type { AiKey } from "#/features/ai/ai-key";

type ImportState =
  | { step: "choose"; file?: File }
  | { step: "reading"; file: File }
  | { step: "problem"; problem: ShownProblem; file?: File }
  | { step: "done"; imported: ImportedCv };

async function readFile(
  file: File,
  aiKey: AiKey,
  signal: AbortSignal,
): Promise<ImportedCv | Failed> {
  try {
    const { importCv } = await import("#/features/ai-import/import-cv");
    return await importCv(file, aiKey, signal);
  } catch {
    return failed("unavailable");
  }
}

export function useImportCv() {
  const [state, setState] = useState<ImportState>({ step: "choose" });
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => () => requestRef.current?.abort(), []);

  async function read(file: File) {
    const aiKey = readAiKey();
    if (!aiKey) {
      return;
    }
    const request = new AbortController();
    requestRef.current = request;
    setState({ step: "reading", file });
    const result = await readFile(file, aiKey, request.signal);
    if (request.signal.aborted) {
      return;
    }
    if (result.ok) {
      setState({ step: "done", imported: result });
    } else if (result.problem !== "cancelled") {
      setState({ step: "problem", problem: result.problem, file });
    }
  }

  function pick(files: readonly File[]) {
    const picked = pickedFile(files);
    if (picked === undefined) {
      return;
    }
    if ("file" in picked) {
      void read(picked.file);
    } else {
      setState({ step: "problem", problem: picked.problem });
    }
  }

  function cancel(file: File) {
    requestRef.current?.abort();
    setState({ step: "choose", file });
  }

  return {
    state,
    pick,
    read: (file: File) => void read(file),
    cancel,
    startOver: () => setState({ step: "choose" }),
  };
}
