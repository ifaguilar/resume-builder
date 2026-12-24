import { describe, expect, it } from "vitest";

import { SETTINGS_META_KEY } from "#/features/export/constants";
import { fileTitle } from "#/features/export/file-name";
import { toJson } from "#/features/export/json-export";
import { fromJson } from "#/features/import/json-import";
import { CV_WORDS } from "#/features/languages/constants";
import {
  FILE_NAME_MAX_LENGTH,
  FONT_SIZES,
  PAGE_SIZES,
  SPACINGS,
} from "#/features/resume/constants";
import { cleanFileName } from "#/features/resume/file-name";
import type { Resume } from "#/features/resume/resume-schema";
import {
  DEFAULT_SETTINGS,
  parseSettings,
} from "#/features/resume/settings-schema";

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

const cases = Object.entries(fixtures).flatMap(([name, resume]) =>
  PAGE_SIZES.flatMap((pageSize) =>
    FONT_SIZES.flatMap((fontSize) =>
      SPACINGS.map((spacing) => ({
        name,
        resume,
        pageSize,
        fontSize,
        spacing,
      })),
    ),
  ),
);

describe("toJson", () => {
  it.each(cases)(
    "$name ($pageSize, $fontSize, $spacing) round-trips through fromJson",
    ({ resume, pageSize, fontSize, spacing }) => {
      const settings = { ...DEFAULT_SETTINGS, pageSize, fontSize, spacing };
      expect(fromJson(toJson(resume, settings))).toEqual({
        ok: true,
        draft: { resume, settings },
      });
    },
  );

  it("puts the settings under meta and keeps the other meta fields", () => {
    const resume: Resume = { meta: { version: "v1.0.0" } };
    const file = JSON.parse(toJson(resume, DEFAULT_SETTINGS));
    expect(file.meta).toEqual({
      version: "v1.0.0",
      [SETTINGS_META_KEY]: { settings: DEFAULT_SETTINGS },
    });
  });

  it("keeps unknown keys", () => {
    const resume = { basics: { name: "Ada" }, extra: { a: 1 } } as Resume;
    expect(JSON.parse(toJson(resume, DEFAULT_SETTINGS)).extra).toEqual({
      a: 1,
    });
  });

  it("ends with a newline", () => {
    expect(toJson({}, DEFAULT_SETTINGS).endsWith("\n")).toBe(true);
  });
});

describe("cleanFileName", () => {
  it.each([
    ["Morgan Achterberg", "Morgan_Achterberg"],
    ["  Ana   María  López ", "Ana_María_López"],
    ['Jo "JJ" O/Neil: Dev?', "Jo_JJ_ONeil_Dev"],
    ["back\\slash pipe|star*", "backslash_pipestar"],
    ["tab\tand\nnewline", "tab_and_newline"],
    ["mixed _ gaps__here", "mixed_gaps_here"],
    ["..hidden.", "hidden"],
    ["_edges_", "edges"],
    ['  <>:"/\\|?*  ', ""],
    [undefined, ""],
    [{ first: "Ada" }, ""],
  ])("%j → %j", (name, expected) => {
    expect(cleanFileName(name)).toBe(expected);
  });

  it("keeps the case and accents as typed", () => {
    expect(cleanFileName("jÖRG weiß")).toBe("jÖRG_weiß");
  });

  it("caps the length without leaving an underscore at the end", () => {
    const cleaned = cleanFileName(`${"a".repeat(99)} b`);
    expect(cleaned).toBe("a".repeat(99));
    expect(Array.from(cleanFileName("é".repeat(150)))).toHaveLength(
      FILE_NAME_MAX_LENGTH,
    );
  });
});

describe("fileTitle", () => {
  const letter = { ...DEFAULT_SETTINGS, pageSize: "LETTER" as const };
  const a4 = { ...DEFAULT_SETTINGS, pageSize: "A4" as const };

  it.each([[undefined], [""], ["Ana"], ["  Ana  "], ['"?" Ana']])(
    "is untitled for the name %j",
    (name) => {
      expect(fileTitle({ basics: { name } }, letter, "Untitled")).toBe(
        "Untitled",
      );
    },
  );

  it("cleans the untitled word", () => {
    expect(fileTitle({}, letter, "Sin título")).toBe("Sin_título");
  });

  it("joins every word of the name with the document word", () => {
    const resume = { basics: { name: "Ana Sofía Torres Villanueva" } };
    expect(fileTitle(resume, letter, "Untitled")).toBe(
      "Ana_Sofía_Torres_Villanueva_Resume",
    );
    expect(fileTitle(resume, a4, "Untitled")).toBe(
      "Ana_Sofía_Torres_Villanueva_CV",
    );
  });

  it("uses the CV language's document word", () => {
    expect(
      fileTitle(
        { basics: { name: "Jörg Weiß" }, meta: { language: "de" } },
        a4,
        "Untitled",
      ),
    ).toBe(`Jörg_Weiß_${CV_WORDS.de.documentWord.A4}`);
  });

  it("uses the name the user gave the file", () => {
    expect(
      fileTitle(
        { basics: { name: "Ana Torres" } },
        { ...letter, fileName: "Ana_2026" },
        "Untitled",
      ),
    ).toBe("Ana_2026");
  });
});

describe("file name settings", () => {
  it.each([
    [undefined, undefined],
    ["", undefined],
    ["  ", undefined],
    ['<>:"', undefined],
    [12, undefined],
    [" My resume 2026 ", "My_resume_2026"],
  ])("parses %j as %j", (fileName, expected) => {
    expect(parseSettings({ fileName }).fileName).toBe(expected);
  });

  it("keeps the file name through export and import", () => {
    const settings = { ...DEFAULT_SETTINGS, fileName: "Ana_2026" };
    const result = fromJson(toJson({ basics: { name: "Ana" } }, settings));
    expect(result.ok && result.draft.settings.fileName).toBe("Ana_2026");
  });
});
