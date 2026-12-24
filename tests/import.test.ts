import { describe, expect, it, vi } from "vitest";

import { SETTINGS_META_KEY } from "#/features/export/constants";
import { toJson } from "#/features/export/json-export";
import {
  IMPORT_ERROR_MESSAGES,
  MAX_IMPORT_BYTES,
  MAX_IMPORT_MEGABYTES,
} from "#/features/import/constants";
import { fromJson, readImportFile } from "#/features/import/json-import";
import { WARNING_MESSAGES } from "#/features/resume/constants";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import { validateResume } from "#/features/resume/validate-resume";

function json(value: unknown): string {
  return JSON.stringify(value);
}

describe("readImportFile", () => {
  it("rejects a file over the size limit without reading it", async () => {
    const file = new Blob([json({})]);
    Object.defineProperty(file, "size", { value: MAX_IMPORT_BYTES + 1 });
    const text = vi.spyOn(file, "text");
    expect(await readImportFile(file)).toEqual({
      ok: false,
      message: IMPORT_ERROR_MESSAGES.tooLarge(),
    });
    expect(text).not.toHaveBeenCalled();
  });

  it("reads a file at the size limit", async () => {
    const file = new Blob([json({ basics: { name: "Ana" } })]);
    Object.defineProperty(file, "size", { value: MAX_IMPORT_BYTES });
    expect(await readImportFile(file)).toMatchObject({ ok: true });
  });

  it("names the limit in the message", () => {
    expect(IMPORT_ERROR_MESSAGES.tooLarge()).toContain(
      String(MAX_IMPORT_MEGABYTES),
    );
  });
});

describe("fromJson", () => {
  it.each(["{", "", "not json", "{'a': 1}"])(
    "rejects invalid JSON %j",
    (text) => {
      expect(fromJson(text)).toEqual({
        ok: false,
        message: IMPORT_ERROR_MESSAGES.notJson(),
      });
    },
  );

  it.each([[], null, "resume", 1, true])(
    "rejects %j, which isn't a resume object",
    (value) => {
      expect(fromJson(json(value))).toEqual({
        ok: false,
        message: IMPORT_ERROR_MESSAGES.notAResume(),
      });
    },
  );

  it("keeps unknown keys, which validation reports", () => {
    const result = fromJson(json({ basics: { name: "Ada" }, hobby: "chess" }));
    if (!result.ok) {
      throw new Error("expected an import");
    }
    expect(result.draft.resume).toEqual({
      basics: { name: "Ada" },
      hobby: "chess",
    });
    expect(validateResume(result.draft.resume).warnings).toContainEqual({
      path: ["hobby"],
      message: WARNING_MESSAGES.unknownKey("hobby"),
    });
  });

  it("uses the default settings when the file has none", () => {
    const result = fromJson(json({ basics: { name: "Ada" } }));
    expect(result).toEqual({
      ok: true,
      draft: {
        resume: { basics: { name: "Ada" } },
        settings: DEFAULT_SETTINGS,
      },
    });
  });

  it("reads saved settings, filling in missing ones", () => {
    const result = fromJson(
      json({ meta: { [SETTINGS_META_KEY]: { settings: { pageSize: "A4" } } } }),
    );
    expect(result).toEqual({
      ok: true,
      draft: { resume: {}, settings: { ...DEFAULT_SETTINGS, pageSize: "A4" } },
    });
  });

  it("resets only the setting that is invalid", () => {
    const result = fromJson(
      json({
        meta: {
          [SETTINGS_META_KEY]: {
            settings: { pageSize: "A4", templateId: "nope" },
          },
        },
      }),
    );
    expect(result).toEqual({
      ok: true,
      draft: { resume: {}, settings: { ...DEFAULT_SETTINGS, pageSize: "A4" } },
    });
  });

  it("opens a file exported under the Modern template's old id", () => {
    const settings = {
      templateId: "default",
      accentColor: "#0f766e",
      fontSize: "large",
      spacing: "compact",
      pageSize: "A4",
      sections: [
        { id: "summary", visible: true },
        { id: "education", visible: true, title: "Studies" },
        { id: "experience", visible: true },
        { id: "skills", visible: false },
        { id: "projects", visible: true },
        { id: "certificates", visible: true },
      ],
      addedSections: ["projects"],
      fileName: "Ana_Torres_CV",
    };
    const result = fromJson(
      json({
        basics: { name: "Ana Torres" },
        meta: { [SETTINGS_META_KEY]: { settings } },
      }),
    );
    expect(result).toEqual({
      ok: true,
      draft: {
        resume: { basics: { name: "Ana Torres" } },
        settings: { ...settings, templateId: "modern" },
      },
    });
  });

  it("keeps the template through an export", () => {
    const settings = { ...DEFAULT_SETTINGS, templateId: "classic" as const };
    const result = fromJson(toJson({}, settings));
    expect(result.ok && result.draft.settings).toEqual(settings);
  });

  it("keeps the added sections through an export", () => {
    const settings = {
      ...DEFAULT_SETTINGS,
      addedSections: ["languages" as const],
    };
    const result = fromJson(toJson({}, settings));
    expect(result.ok && result.draft.settings).toEqual(settings);
  });

  it("keeps Work and Education left out through an export", () => {
    const settings = { ...DEFAULT_SETTINGS, addedSections: [] };
    const result = fromJson(toJson({}, settings));
    expect(result.ok && result.draft.settings.addedSections).toEqual([]);
  });

  it.each([null, "A4", [], { settings: "A4" }])(
    "ignores an unreadable settings entry %j",
    (entry) => {
      const result = fromJson(json({ meta: { [SETTINGS_META_KEY]: entry } }));
      expect(result).toEqual({
        ok: true,
        draft: { resume: {}, settings: DEFAULT_SETTINGS },
      });
    },
  );

  it("keeps the other meta fields", () => {
    const result = fromJson(
      json({
        meta: {
          version: "v1.0.0",
          [SETTINGS_META_KEY]: { settings: DEFAULT_SETTINGS },
        },
      }),
    );
    if (!result.ok) {
      throw new Error("expected an import");
    }
    expect(result.draft.resume).toEqual({ meta: { version: "v1.0.0" } });
  });

  it("keeps a meta that isn't an object as it is", () => {
    const result = fromJson(json({ meta: "v1" }));
    if (!result.ok) {
      throw new Error("expected an import");
    }
    expect(result.draft.resume).toEqual({ meta: "v1" });
  });
});
