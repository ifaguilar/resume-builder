import { parseDraft, serializeDraft } from "#/features/storage/draft-format";
import type { Draft } from "#/features/storage/draft-format";
import type {
  DraftStorage,
  SaveResult,
} from "#/features/storage/draft-storage";
import { DEMO_STORAGE_KEY } from "#/pages/demo/constants";
import { SAMPLE_DRAFT } from "#/pages/demo/sample-draft";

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
