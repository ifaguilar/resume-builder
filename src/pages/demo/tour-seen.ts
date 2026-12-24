export const TOUR_STORAGE_KEY = "demo-tour";
const SEEN = "seen";

export function tourSeen(): boolean {
  try {
    return sessionStorage.getItem(TOUR_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

export function markTourSeen(): void {
  try {
    sessionStorage.setItem(TOUR_STORAGE_KEY, SEEN);
  } catch {
    return;
  }
}
