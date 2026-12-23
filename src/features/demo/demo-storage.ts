import { DEMO_STORAGE_KEY } from "#/features/demo/constants";
import { SAMPLE_DRAFT } from "#/features/demo/sample-draft";
import { parseDraft, serializeDraft } from "#/features/storage/draft-format";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage, SaveResult } from "#/features/storage/storage";

function readDemo(): Draft {
  try {
    const text = sessionStorage.getItem(DEMO_STORAGE_KEY);
    return (text === null ? undefined : parseDraft(text)) ?? SAMPLE_DRAFT;
  } catch {
    return SAMPLE_DRAFT;
  }
}

function writeDemo(draft: Draft): SaveResult {
  try {
    sessionStorage.setItem(DEMO_STORAGE_KEY, serializeDraft(draft));
    return "saved";
  } catch {
    return "failed";
  }
}

export const demoStorage: DraftStorage = {
  loadDraft: () => Promise.resolve(readDemo()),
  saveDraft: (draft) => Promise.resolve(writeDemo(draft)),
};
