import { config } from "zod/v4/core";

import { getLocale } from "#/paraglide/runtime.js";
import type { Locale } from "#/paraglide/runtime.js";

type ValidationLocale = { default: () => Parameters<typeof config>[0] };

const VALIDATION_LOCALES = {
  en: undefined,
  es: () => import("zod/v4/locales/es.js"),
  fr: () => import("zod/v4/locales/fr.js"),
  de: () => import("zod/v4/locales/de.js"),
} satisfies Record<Locale, (() => Promise<ValidationLocale>) | undefined>;

export async function applyUiLanguage(): Promise<void> {
  const locale = getLocale();
  document.documentElement.lang = locale;
  const load = VALIDATION_LOCALES[locale];
  if (load) {
    config((await load()).default());
  }
}
