import { getLocale, locales, setLocale } from "#/paraglide/runtime.js";

export function applyUiLanguage(): void {
  document.documentElement.lang = getLocale();
}

export function changeUiLanguage(next: unknown): void {
  const locale = locales.find((item) => item === next);
  if (locale) {
    void setLocale(locale);
  }
}
