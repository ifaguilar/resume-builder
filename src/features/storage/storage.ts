import type { DraftStorage } from "#/features/storage/draft-storage";
import { localDraftStorage } from "#/features/storage/local-storage";

export const storage: DraftStorage = localDraftStorage;
