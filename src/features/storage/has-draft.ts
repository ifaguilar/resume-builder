import { DRAFT_STORAGE_KEY } from "#/features/storage/constants";

export function hasStoredDraft(): boolean {
  try {
    return localStorage.getItem(DRAFT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}
