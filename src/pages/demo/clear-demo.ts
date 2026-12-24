import { DEMO_STORAGE_KEY } from "#/pages/demo/constants";

export function clearDemo(): void {
  try {
    sessionStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    return;
  }
}
