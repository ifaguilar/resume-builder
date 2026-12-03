import {
  DRAFT_BACKUP_STORAGE_KEY,
  DRAFT_STORAGE_KEY,
} from "#/features/storage/constants";
import { parseDraft, serializeDraft } from "#/features/storage/draft-format";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage, SaveResult } from "#/features/storage/storage";

// Moves an unreadable draft aside so the next save can't destroy it. The
// first backup is kept: it's the one most likely to hold real work.
function backUp(text: string) {
  if (localStorage.getItem(DRAFT_BACKUP_STORAGE_KEY) === null) {
    localStorage.setItem(DRAFT_BACKUP_STORAGE_KEY, text);
  }
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

// Storage can be blocked (SecurityError) or full (QuotaExceededError). The
// app keeps working either way: nothing loads, or a save fails and the next
// change tries again.
function readDraft(): Draft | undefined {
  try {
    const text = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (text === null) {
      return undefined;
    }
    const draft = parseDraft(text);
    if (!draft) {
      backUp(text);
    }
    return draft;
  } catch {
    return undefined;
  }
}

function writeDraft(draft: Draft): SaveResult {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, serializeDraft(draft));
    return "saved";
  } catch {
    return "failed";
  }
}

export const localDraftStorage: DraftStorage = {
  loadDraft: () => Promise.resolve(readDraft()),
  saveDraft: (draft) => Promise.resolve(writeDraft(draft)),
};
