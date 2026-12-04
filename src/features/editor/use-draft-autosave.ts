import { useEffect, useRef, useState } from "react";

import { DRAFT_SAVE_DEBOUNCE_MS } from "#/features/editor/constants";
import { createDebouncedSave } from "#/features/editor/debounced-save";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { storage } from "#/features/storage/storage";
import type { SaveResult } from "#/features/storage/storage";

export type SaveStatus = "idle" | "saving" | SaveResult;

export function useDraftAutosave(
  form: ResumeForm,
  settings: Settings,
): { status: SaveStatus; cancel: () => void } {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const settingsRef = useRef(settings);
  const draftSaveRef = useRef<ReturnType<
    typeof createDebouncedSave<Draft>
  > | null>(null);

  useEffect(() => {
    let lastValues = form.state.values;
    const debounced = createDebouncedSave<Draft>({
      save: (draft) => void storage.saveDraft(draft).then(setStatus),
      delayMs: DRAFT_SAVE_DEBOUNCE_MS,
    });
    const draftSave = {
      ...debounced,
      schedule: (draft: Draft) => {
        setStatus("saving");
        debounced.schedule(draft);
      },
    };
    draftSaveRef.current = draftSave;

    const subscription = form.store.subscribe(() => {
      const { values } = form.state;
      if (values === lastValues) {
        return;
      }
      lastValues = values;
      draftSave.schedule({ resume: values, settings: settingsRef.current });
    });

    function flushWhenHidden() {
      if (document.visibilityState === "hidden") {
        draftSave.flush();
      }
    }
    window.addEventListener("pagehide", draftSave.flush);
    document.addEventListener("visibilitychange", flushWhenHidden);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("pagehide", draftSave.flush);
      document.removeEventListener("visibilitychange", flushWhenHidden);
      draftSave.flush();
      draftSaveRef.current = null;
    };
  }, [form]);

  useEffect(() => {
    if (settingsRef.current === settings) {
      return;
    }
    settingsRef.current = settings;
    draftSaveRef.current?.schedule({ resume: form.state.values, settings });
  }, [form, settings]);

  return { status, cancel: () => draftSaveRef.current?.cancel() };
}
