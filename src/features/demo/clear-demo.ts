import { DEMO_STORAGE_KEY } from "#/features/demo/constants";

export function clearDemo(): void {
  try {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    return;
  }
}
