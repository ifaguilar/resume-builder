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
      withPresentSections(DEFAULT_SETTINGS, {
        certificates: [{ name: "CKA" }],
        projects: [],
        languages: [{}],
        work: [{ name: "Acme" }],
      }).addedSections,
    ).toEqual(["languages", "certificates"]);
  });

  it("returns the same settings when nothing is new", () => {
    const settings = added(["projects"]);
    expect(withPresentSections(settings, { projects: [{}] })).toBe(settings);
    expect(withPresentSections(settings, undefined)).toBe(settings);
  });
});

describe("withAddedSection", () => {
  it("adds a section once, in the fixed order", () => {
    const settings = withAddedSection(added(["certificates"]), "projects");
    expect(settings.addedSections).toEqual(["projects", "certificates"]);
    expect(withAddedSection(settings, "projects")).toBe(settings);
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
