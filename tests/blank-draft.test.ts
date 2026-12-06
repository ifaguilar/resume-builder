import { describe, expect, it } from "vitest";

import { blankDraft } from "#/features/editor/blank-draft";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";

const resume: Resume = {
  basics: { name: "Ana Torres", email: "ana@example.com" },
  work: [{ name: "Northwind", position: "Engineer" }],
  certificates: [{ name: "CKA", issuer: "CNCF" }],
};

const customized: Settings = {
  templateId: DEFAULT_SETTINGS.templateId,
  accentColor: "#7c3aed",
  pageSize: "A4",
  sections: DEFAULT_SETTINGS.sections.map((section) =>
    section.id === "skills"
      ? { ...section, visible: false, title: "Toolbox" }
      : section,
  ),
  addedSections: ["projects", "certificates"],
  fileName: "Ana_2026",
};

describe("blankDraft", () => {
  it("clears the content and keeps only the CV language", () => {
    const draft = blankDraft(
      { ...resume, meta: { language: "es" } },
      customized,
    );
    expect(draft.resume).toEqual({ meta: { language: "es" } });
  });

  it("starts with no meta when no CV language was set", () => {
    expect(blankDraft(resume, customized).resume).toEqual({});
  });

  it("keeps the page size and accent color, and resets the sections", () => {
    expect(blankDraft(resume, customized).settings).toEqual({
      ...DEFAULT_SETTINGS,
      accentColor: "#7c3aed",
      pageSize: "A4",
    });
  });

  it("goes back to the automatic file name", () => {
    expect(blankDraft(resume, customized).settings).not.toHaveProperty(
      "fileName",
    );
  });
});
