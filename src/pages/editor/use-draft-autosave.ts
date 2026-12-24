import { useCallback, useEffect, useRef, useState } from "react";
import type { SetStateAction } from "react";

import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import type {
  DraftStorage,
  SaveResult,
} from "#/features/storage/draft-storage";
import { DRAFT_SAVE_DEBOUNCE_MS } from "#/pages/editor/constants";
import { createDebouncedSave } from "#/shared/lib/debounced-save";
import { createValueStore } from "#/shared/lib/value-store";
import type { ValueStore } from "#/shared/lib/value-store";

export type SaveStatus = "idle" | "saving" | SaveResult;

export function useDraftAutosave(
  form: ResumeForm,
  initialSettings: Settings,
  storage: DraftStorage,
): {
  status: ValueStore<SaveStatus>;
  cancel: () => void;
  changeSettings: (action: SetStateAction<Settings>) => Settings;
} {
  const [status] = useState(() => createValueStore<SaveStatus>("idle"));
  const settingsRef = useRef(initialSettings);
  const draftSaveRef = useRef<ReturnType<
    typeof createDebouncedSave<Draft>
  > | null>(null);

  useEffect(() => {
    let lastValues = form.state.values;
    const debounced = createDebouncedSave<Draft>({
      save: (draft) => void storage.saveDraft(draft).then(status.set),
      delayMs: DRAFT_SAVE_DEBOUNCE_MS,
    });
    const draftSave = {
      ...debounced,
      schedule: (draft: Draft) => {
        status.set("saving");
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
  }, [form, status, storage]);

  const changeSettings = useCallback(
    (action: SetStateAction<Settings>): Settings => {
      const current = settingsRef.current;
      const next = typeof action === "function" ? action(current) : action;
      if (next !== current) {
        settingsRef.current = next;
        draftSaveRef.current?.schedule({
          resume: form.state.values,
          settings: next,
        });
      }
      return next;
    },
    [form],
  );

  return {
    status,
    cancel: () => draftSaveRef.current?.cancel(),
    changeSettings,
  };
}
