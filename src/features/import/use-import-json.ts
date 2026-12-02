import { use, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { IMPORT_ERROR_MESSAGES } from "#/features/import/constants";
import { fromJson } from "#/features/import/json-import";
import type { ImportResult } from "#/features/import/json-import";
import { hasResumeContent } from "#/features/resume-form/has-content";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import type { Notice } from "#/shared/components/notice-dialog";
import type { ActionStatus } from "#/shared/components/status-icon";
import { useFeedback } from "#/shared/lib/use-feedback";

async function readImport(file: File): Promise<ImportResult> {
  try {
    return fromJson(await file.text());
  } catch {
    return { ok: false, message: IMPORT_ERROR_MESSAGES.unreadable() };
  }
}

// An import remounts the whole editor, so the new editor learns from
// `imported` that it should confirm the import.
export function useImportJson({
  form,
  imported,
  onImport,
}: {
  form: ResumeForm;
  imported: boolean;
  onImport: (draft: Draft) => void;
}) {
  const done = useFeedback(imported);
  const announce = use(AnnounceContext);

  useEffect(() => {
    if (imported) {
      announce(m.import_json_done());
    }
  }, [imported, announce]);

  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Cleared so picking the same file again still fires a change.
    input.value = "";
    if (!file) {
      return;
    }

    const result = await readImport(file);
    if (!result.ok) {
      setNotice({ title: m.import_error_title(), message: result.message });
    } else if (hasResumeContent(form.state.values)) {
      setPending(result.draft);
    } else {
      onImport(result.draft);
    }
  }

  const status: ActionStatus = done.shown ? "done" : "idle";

  return {
    status,
    inputRef,
    pick: () => inputRef.current?.click(),
    handleFile,
    pending,
    confirm: () => {
      if (pending) {
        onImport(pending);
      }
      setPending(null);
    },
    cancel: () => setPending(null),
    notice,
    clearNotice: () => setNotice(null),
  };
}

export type JsonImport = ReturnType<typeof useImportJson>;
