import { describe, expect, it } from "vitest";

import { blankDraft } from "#/features/editor/blank-draft";
import { BACKGROUND_SECTION_IDS } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";

const resume: Resume = {
  basics: { name: "Ana Torres", email: "ana@example.com" },
  work: [{ name: "Northwind", position: "Engineer" }],
  certificates: [{ name: "CKA", issuer: "CNCF" }],
};

const customized: Settings = {
  templateId: "classic",
  accentColor: "#7c3aed",
  fontSize: "small",
  spacing: "roomy",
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
      BACKGROUND_SECTION_IDS,
    );
    expect(draft.resume).toEqual({ meta: { language: "es" } });
  });

  it("starts with no meta when no CV language was set", () => {
    expect(
      blankDraft(resume, customized, BACKGROUND_SECTION_IDS).resume,
    ).toEqual({});
  });

  it("keeps the template, page size, font size, spacing and accent color, and resets the sections", () => {
    expect(
      blankDraft(resume, customized, BACKGROUND_SECTION_IDS).settings,
    ).toEqual({
      ...DEFAULT_SETTINGS,
      templateId: "classic",
      accentColor: "#7c3aed",
      fontSize: "small",
      spacing: "roomy",
      pageSize: "A4",
    });
  });

  it.each([
    [["work", "education"] as const, ["work", "education"]],
    [["education"] as const, ["education"]],
    [[] as const, []],
  ])("adds the sections %j that were ticked", (answers, expected) => {
    expect(
      blankDraft(resume, customized, answers).settings.addedSections,
    ).toEqual(expected);
  });

  it("goes back to the automatic file name", () => {
    expect(
      blankDraft(resume, customized, BACKGROUND_SECTION_IDS).settings,
    ).not.toHaveProperty("fileName");
  });
});
