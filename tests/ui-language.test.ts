import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import {
  applyEditorLanguage,
  applyUiLanguage,
} from "#/features/languages/ui-language";
import { getLocale, overwriteGetLocale } from "#/paraglide/runtime.js";

const detectLocale = getLocale;
const { localeError } = z.config();

function zodMessage() {
  return z.string().safeParse(1).error?.issues[0]?.message;
}

const ENGLISH_MESSAGE = zodMessage();

beforeEach(() => {
  vi.stubGlobal("document", { documentElement: { lang: "en" } });
  overwriteGetLocale(() => "es");
});

afterEach(() => {
  vi.unstubAllGlobals();
  overwriteGetLocale(detectLocale);
  z.config({ localeError });
});

describe("the app's language", () => {
  it("leaves Zod's messages alone outside the editor", () => {
    applyUiLanguage();
    expect(document.documentElement.lang).toBe("es");
    expect(zodMessage()).toBe(ENGLISH_MESSAGE);
  });

  it("reaches Zod's messages in the editor", async () => {
    await applyEditorLanguage();
    expect(document.documentElement.lang).toBe("es");
    expect(zodMessage()).not.toBe(ENGLISH_MESSAGE);
  });
});
