import { describe, expect, it } from "vitest";

import {
  isShownSection,
  moveShownSection,
  sectionSetting,
  sectionTitleSetting,
  titleFieldText,
  updateSection,
  withSectionTitle,
} from "#/features/design/section-settings";
import {
  FONT_SIZES,
  SPACINGS,
  TEMPLATE_IDS,
} from "#/features/resume/constants";
import {
  DEFAULT_SETTINGS,
  parseSections,
  parseSettings,
} from "#/features/resume/settings-schema";

function isCoreSection(id: string): boolean {
  return id !== "projects" && id !== "certificates";
}

function ids(sections: { id: string }[]): string[] {
  return sections.map(({ id }) => id);
}

describe("parseSettings", () => {
  it("gives every setting its default when there are none", () => {
    expect(parseSettings(undefined)).toEqual(DEFAULT_SETTINGS);
  });

  it("keeps the valid settings when one is invalid", () => {
    expect(
      parseSettings({ pageSize: "A4", templateId: "fancy", sections: 3 }),
    ).toEqual({ ...DEFAULT_SETTINGS, pageSize: "A4" });
  });

  it.each([["red"], ["#abc"], [12], [null]])(
    "falls back to the default accent color for %j",
    (accentColor) => {
      expect(parseSettings({ pageSize: "A4", accentColor })).toEqual({
        ...DEFAULT_SETTINGS,
        pageSize: "A4",
      });
    },
  );

  it.each(TEMPLATE_IDS)("keeps the template %s", (templateId) => {
    expect(parseSettings({ templateId }).templateId).toBe(templateId);
  });

  it("reads the Modern template's old id", () => {
    const settings = { accentColor: "#0f766e", pageSize: "A4" };
    expect(parseSettings({ ...settings, templateId: "default" })).toEqual({
      ...DEFAULT_SETTINGS,
      ...settings,
      templateId: "modern",
    });
  });

  it.each([[undefined], ["fancy"], [1], [null]])(
    "falls back to the default template for %j",
    (templateId) => {
      expect(parseSettings({ pageSize: "A4", templateId })).toEqual({
        ...DEFAULT_SETTINGS,
        templateId: "modern",
        pageSize: "A4",
      });
    },
  );

  it.each(FONT_SIZES)("keeps the font size %s", (fontSize) => {
    expect(parseSettings({ fontSize }).fontSize).toBe(fontSize);
  });

  it.each([[undefined], ["huge"], [11], [null]])(
    "falls back to the normal font size for %j",
    (fontSize) => {
      expect(parseSettings({ pageSize: "A4", fontSize })).toEqual({
        ...DEFAULT_SETTINGS,
        fontSize: "normal",
        pageSize: "A4",
      });
    },
  );

  it.each(SPACINGS)("keeps the spacing %s", (spacing) => {
    expect(parseSettings({ spacing }).spacing).toBe(spacing);
  });

  it.each([[undefined], ["tight"], [4], [null]])(
    "falls back to the normal spacing for %j",
    (spacing) => {
      expect(parseSettings({ pageSize: "A4", spacing })).toEqual({
        ...DEFAULT_SETTINGS,
        spacing: "normal",
        pageSize: "A4",
      });
    },
  );

  it("stores the accent color in lowercase", () => {
    expect(parseSettings({ accentColor: "#C0392B" }).accentColor).toBe(
      "#c0392b",
    );
  });

  it("drops the old themeId", () => {
    expect(parseSettings({ themeId: "default" })).toEqual(DEFAULT_SETTINGS);
  });

  it.each([
    [
      ["certificates", "projects"],
      ["certificates", "projects"],
    ],
    [["languages", "awards", "languages", 3], ["languages"]],
    [[], []],
    ["projects", ["work", "education"]],
    [null, ["work", "education"]],
  ])("reads the added sections %j as %j", (addedSections, expected) => {
    expect(parseSettings({ addedSections }).addedSections).toEqual(expected);
  });

  it("adds Work and Education when the added sections are missing", () => {
    expect(parseSettings({}).addedSections).toEqual(["work", "education"]);
  });
});

describe("parseSections", () => {
  it("uses the default order for a value that isn't a list", () => {
    expect(parseSections("skills")).toEqual(DEFAULT_SETTINGS.sections);
  });

  it("keeps a saved order, visibility and title", () => {
    const saved = [
      { id: "summary", visible: false },
      { id: "education", visible: true, title: "Studies" },
      { id: "skills", visible: true },
      { id: "projects", visible: false },
      { id: "experience", visible: true },
      { id: "certificates", visible: true },
    ];
    expect(parseSections(saved)).toEqual(saved);
  });

  it("drops unknown, repeated and broken entries", () => {
    expect(
      ids(
        parseSections([
          { id: "summary", visible: true },
          { id: "awards", visible: true },
          { id: "education", visible: true },
          { id: "education", visible: false },
          { id: "skills", visible: "yes" },
          { id: "projects", visible: true, extra: 1 },
          { id: "experience", visible: true },
        ]),
      ),
    ).toEqual([
      "summary",
      "skills",
      "education",
      "certificates",
      "experience",
      "projects",
    ]);
  });

  it("puts a missing section after the one it follows by default", () => {
    expect(
      ids(
        parseSections([
          { id: "summary", visible: true },
          { id: "education", visible: true },
          { id: "skills", visible: true },
          { id: "experience", visible: true },
        ]),
      ),
    ).toEqual([
      "summary",
      "education",
      "certificates",
      "skills",
      "experience",
      "projects",
    ]);
  });

  it("keeps the summary first", () => {
    expect(
      ids(
        parseSections([
          { id: "skills", visible: true },
          { id: "summary", visible: true },
        ]),
      ),
    ).toEqual([
      "summary",
      "skills",
      "experience",
      "projects",
      "education",
      "certificates",
    ]);
  });

  it("trims titles and drops blank ones", () => {
    expect(
      parseSections([
        { id: "summary", visible: true, title: "  Profile " },
        { id: "skills", visible: true, title: "   " },
      ]).slice(0, 2),
    ).toEqual([
      { id: "summary", visible: true, title: "Profile" },
      { id: "skills", visible: true },
    ]);
  });
});

describe("sectionTitleSetting", () => {
  it.each([
    ["Work History", "Experience", "Work History"],
    ["  Work History  ", "Experience", "Work History"],
    ["", "Experience", undefined],
    ["   ", "Experience", undefined],
    ["Experience", "Experience", undefined],
    [" Experience ", "Experience", undefined],
  ])("%j with default %j stores %j", (text, defaultTitle, expected) => {
    expect(sectionTitleSetting(text, defaultTitle)).toBe(expected);
  });
});

describe("titleFieldText", () => {
  it("keeps the typed text while the stored title is unchanged", () => {
    expect(
      titleFieldText({
        text: "Jobs",
        value: "Roles",
        previousValue: "Roles",
        focused: false,
      }),
    ).toBe("Jobs");
  });

  it("takes a title renamed elsewhere", () => {
    expect(
      titleFieldText({
        text: "Roles",
        value: "Work History",
        previousValue: "Roles",
        focused: false,
      }),
    ).toBe("Work History");
  });

  it("shows the placeholder when the title goes back to the default", () => {
    expect(
      titleFieldText({
        text: "Roles",
        value: undefined,
        previousValue: "Roles",
        focused: false,
      }),
    ).toBe("");
  });

  it("keeps what someone is typing when their own commit lands", () => {
    expect(
      titleFieldText({
        text: "Work Histor",
        value: "Work Hist",
        previousValue: undefined,
        focused: true,
      }),
    ).toBe("Work Histor");
  });
});

describe("section helpers", () => {
  it("leaves out an absent title", () => {
    expect(sectionSetting("skills", true, undefined)).toEqual({
      id: "skills",
      visible: true,
    });
  });

  it("moves sections after the summary", () => {
    expect(
      ids(moveShownSection(DEFAULT_SETTINGS.sections, () => true, 3, 0)),
    ).toEqual([
      "summary",
      "education",
      "skills",
      "experience",
      "projects",
      "certificates",
    ]);
  });

  it.each([
    [2, 0, ["education", "skills", "experience", "projects", "certificates"]],
    [0, 2, ["experience", "projects", "education", "skills", "certificates"]],
    [0, 1, ["experience", "skills", "projects", "education", "certificates"]],
    [1, 1, ["skills", "experience", "projects", "education", "certificates"]],
  ])(
    "moves shown section %i to %i and keeps hidden ones in place",
    (from, to, expected) => {
      expect(
        ids(
          moveShownSection(DEFAULT_SETTINGS.sections, isCoreSection, from, to),
        ),
      ).toEqual(["summary", ...expected]);
    },
  );

  it.each([
    ["skills", [], true],
    ["projects", [], false],
    ["projects", ["projects"], true],
    ["certificates", ["languages"], false],
  ] as const)("shows %s in Design with %j added: %s", (id, added, shown) => {
    expect(isShownSection(id, added)).toBe(shown);
  });

  it("keeps the same list when a change leaves the section as it was", () => {
    const sections = DEFAULT_SETTINGS.sections;
    expect(
      updateSection(sections, "skills", (section) =>
        sectionSetting(section.id, section.visible, undefined),
      ),
    ).toBe(sections);
  });

  it("returns a new list with the changed section", () => {
    const sections = DEFAULT_SETTINGS.sections;
    const next = updateSection(sections, "skills", (section) =>
      sectionSetting(section.id, false, "Tools"),
    );
    expect(next).not.toBe(sections);
    expect(next.find(({ id }) => id === "skills")).toEqual({
      id: "skills",
      visible: false,
      title: "Tools",
    });
    expect(sections.find(({ id }) => id === "skills")).toEqual({
      id: "skills",
      visible: true,
    });
  });
});

describe("withSectionTitle", () => {
  it("stores a new title", () => {
    const settings = withSectionTitle(
      DEFAULT_SETTINGS,
      "experience",
      " Career ",
      "Work Experience",
    );
    expect(settings.sections.find(({ id }) => id === "experience")?.title).toBe(
      "Career",
    );
  });

  it("removes a title set back to the default", () => {
    const renamed = withSectionTitle(
      DEFAULT_SETTINGS,
      "skills",
      "Tools",
      "Skills",
    );
    const reset = withSectionTitle(renamed, "skills", "", "Skills");
    expect(reset.sections.find(({ id }) => id === "skills")).toEqual({
      id: "skills",
      visible: true,
    });
  });

  it("returns the same settings when nothing changes", () => {
    expect(
      withSectionTitle(DEFAULT_SETTINGS, "skills", "Skills", "Skills"),
    ).toBe(DEFAULT_SETTINGS);
  });
});
