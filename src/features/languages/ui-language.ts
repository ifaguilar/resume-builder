import { getLocale } from "#/paraglide/runtime.js";

export function applyUiLanguage(): void {
  document.documentElement.lang = getLocale();
}
