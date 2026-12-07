import { describe, expect, it } from "vitest";

import { draftFile } from "#/features/app-errors/download-draft";
import { JSON_MIME_TYPE } from "#/features/export/constants";
import { fromJson } from "#/features/import/json-import";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

describe("draftFile", () => {
  it.each(Object.entries(fixtures))(
    "imports back as the same draft (%s)",
    async (_path, resume) => {
      const settings: Settings = {
        ...DEFAULT_SETTINGS,
        accentColor: "#0f766e",
        pageSize: "A4",
      };
      const file = draftFile({ resume, settings });

      expect(file.type).toBe(JSON_MIME_TYPE);
      expect(fromJson(await file.text())).toEqual({
        ok: true,
        draft: { resume, settings },
      });
    },
  );
});
