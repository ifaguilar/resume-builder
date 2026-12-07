import { describe, expect, it } from "vitest";

import {
  isSectionPresent,
  withAddedSection,
  withoutSection,
  withPresentSections,
} from "#/features/resume-form/optional-sections";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";

function added(addedSections: Settings["addedSections"]): Settings {
  return { ...DEFAULT_SETTINGS, addedSections };
}

describe("isSectionPresent", () => {
  it.each([
    [undefined, false],
    [[], false],
    [[{}], true],
    [[{ hobby: "chess" }], true],
    ["Spanish", true],
    [null, true],
  ])("counts %j as present: %j", (value, expected) => {
    expect(isSectionPresent(value)).toBe(expected);
  });
});

describe("withPresentSections", () => {
  it("adds the optional sections that hold data, in the fixed order", () => {
    expect(
      withPresentSections(added([]), {
        certificates: [{ name: "CKA" }],
        projects: [],
        languages: [{}],
        work: [{ name: "Acme" }],
      }).addedSections,
    ).toEqual(["work", "languages", "certificates"]);
  });

  it("keeps the CV order", () => {
    const settings = withPresentSections(DEFAULT_SETTINGS, {
      projects: [{ name: "CLI" }],
    });
    expect(settings.sections).toBe(DEFAULT_SETTINGS.sections);
  });

  it("returns the same settings when nothing is new", () => {
    const settings = added(["projects"]);
    expect(withPresentSections(settings, { projects: [{}] })).toBe(settings);
    expect(withPresentSections(settings, undefined)).toBe(settings);
  });
});

function order(settings: Settings): string[] {
  return settings.sections.map((section) => section.id);
}

describe("withAddedSection", () => {
  it("adds a section once and moves it to the end of the CV", () => {
    const settings = withAddedSection(added(["certificates"]), "projects");
    expect(settings.addedSections).toEqual(["certificates", "projects"]);
    expect(order(settings)).toEqual([
      "summary",
      "skills",
      "experience",
      "education",
      "certificates",
      "projects",
    ]);
    expect(withAddedSection(settings, "projects")).toBe(settings);
  });

  it("puts Work and Education back where they were", () => {
    const removed = withoutSection(
      withoutSection(DEFAULT_SETTINGS, "work"),
      "education",
    );
    const settings = withAddedSection(
      withAddedSection(removed, "education"),
      "work",
    );
    expect(settings.addedSections).toEqual(["education", "work"]);
    expect(settings.sections).toBe(DEFAULT_SETTINGS.sections);
  });

  it("leaves the CV order alone for Languages", () => {
    const settings = withAddedSection(DEFAULT_SETTINGS, "languages");
    expect(settings.sections).toBe(DEFAULT_SETTINGS.sections);
  });
});

describe("withoutSection", () => {
  it("drops the section and resets its CV title and visibility", () => {
    const settings: Settings = {
      ...added(["projects", "certificates"]),
      sections: DEFAULT_SETTINGS.sections.map((section) =>
        section.id === "certificates"
          ? { id: "certificates", visible: false, title: "Licenses" }
          : section,
      ),
    };
    expect(withoutSection(settings, "certificates")).toEqual({
      ...added(["projects"]),
      sections: DEFAULT_SETTINGS.sections,
    });
  });

  it("resets the Work experience title when removing Work", () => {
    const settings: Settings = {
      ...DEFAULT_SETTINGS,
      sections: DEFAULT_SETTINGS.sections.map((section) =>
        section.id === "experience"
          ? { id: "experience", visible: false, title: "Jobs" }
          : section,
      ),
    };
    expect(withoutSection(settings, "work")).toEqual({
      ...added(["education"]),
      sections: DEFAULT_SETTINGS.sections,
    });
  });

  it("keeps the CV sections when removing Languages", () => {
    const settings = added(["languages"]);
    const result = withoutSection(settings, "languages");
    expect(result.addedSections).toEqual([]);
    expect(result.sections).toBe(settings.sections);
  });

  it("returns the same settings when the section wasn't added", () => {
    expect(withoutSection(DEFAULT_SETTINGS, "projects")).toBe(DEFAULT_SETTINGS);
  });
});
