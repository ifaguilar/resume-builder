import { useEffect, useState } from "react";

import { PREVIEW_DEBOUNCE_MS } from "#/features/editor/constants";
import { createDebouncedSave } from "#/features/editor/debounced-save";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Resume } from "#/features/resume/resume-schema";

export function usePreviewResume(form: ResumeForm): Resume {
  const [resume, setResume] = useState(() => form.state.values);

  useEffect(() => {
    let lastValues = form.state.values;
    const update = createDebouncedSave<Resume>({
      save: setResume,
      delayMs: PREVIEW_DEBOUNCE_MS,
    });

    const subscription = form.store.subscribe(() => {
      const { values } = form.state;
      if (values === lastValues) {
        return;
      }
      lastValues = values;
      update.schedule(values);
    });

    document.addEventListener("focusout", update.flush);

    return () => {
      subscription.unsubscribe();
      document.removeEventListener("focusout", update.flush);
      update.cancel();
    };
  }, [form]);

  return resume;
}
