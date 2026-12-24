import type { Draft } from "#/features/storage/draft-format";

export type SaveResult = "saved" | "failed";

export type DraftStorage = {
  loadDraft(): Promise<Draft | undefined>;
  saveDraft(draft: Draft): Promise<SaveResult>;
};
