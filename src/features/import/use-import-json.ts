import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { readImportFile } from "#/features/import/json-import";
import { hasResumeContent } from "#/features/resume-form/has-content";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import type { Notice } from "#/shared/components/notice-dialog";

export function useImportJson({
  form,
  onImport,
}: {
  form: ResumeForm;
  onImport: (draft: Draft) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }

    const result = await readImportFile(file);
    if (!result.ok) {
      setNotice({ title: m.import_error_title(), message: result.message });
    } else if (hasResumeContent(form.state.values)) {
      setPending(result.draft);
    } else {
      onImport(result.draft);
    }
  }

  return {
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
