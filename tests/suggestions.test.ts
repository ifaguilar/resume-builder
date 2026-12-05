import { describe, expect, it } from "vitest";

import { resumeSuggestions } from "#/features/resume-form/resume-suggestions";
import { stepStatuses } from "#/features/resume-form/step-status";
import {
  entryRef,
  fieldTargets,
  isHeldBy,
  stepSuggestionItems,
  withHeldItems,
} from "#/features/resume-form/suggestion-items";
import type { SuggestionItem } from "#/features/resume-form/suggestion-items";
import { indexWarnings } from "#/features/resume-form/warning-index";
import { CAREER_BREAK_TYPE } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";

const fixtures = import.meta.glob<Resume>("/tests/fixtures/*.json", {
  eager: true,
  import: "default",
});

function kinds(resume: unknown): string[] {
  return resumeSuggestions(resume).map(({ kind }) => kind);
}

describe("resumeSuggestions", () => {
  it.each([[{}], [{ basics: {}, skills: [], work: [] }]])(
    "suggests contact details and a skill for %j",
    (resume) => {
      expect(kinds(resume)).toEqual(["email", "phone", "location", "skill"]);
    },
  );

  it.each(["junior", "senior", "spanish", "french", "german"])(
    "has nothing to suggest for the %s fixture",
    (name) => {
      const resume = fixtures[`/tests/fixtures/${name}.json`];
      expect(resume).toBeDefined();
      expect(resumeSuggestions(resume)).toEqual([]);
    },
  );

  it("suggests a job's title, company and start date, but not its end date", () => {
    expect(resumeSuggestions({ work: [{ endDate: "" }] })).toEqual(
      expect.arrayContaining([
        { path: ["work", 0, "position"], kind: "position" },
        { path: ["work", 0, "name"], kind: "company" },
        { path: ["work", 0, "startDate"], kind: "startDate" },
      ]),
    );
    expect(kinds({ work: [{ endDate: "" }] })).not.toContain("endDate");
  });

  it("skips career breaks", () => {
    expect(
      kinds({ work: [{ type: CAREER_BREAK_TYPE, startDate: "2020" }] }),
    ).not.toContain("position");
  });

  it("treats whitespace as empty", () => {
    expect(kinds({ basics: { email: "  " } })).toContain("email");
  });

  it("is happy with a city or a country", () => {
    expect(kinds({ basics: { location: { city: "Lyon" } } })).not.toContain(
      "location",
    );
    expect(
      kinds({ basics: { location: { countryCode: "FR" } } }),
    ).not.toContain("location");
  });

  it("counts a category with only keywords as a skill", () => {
    expect(kinds({ skills: [{ keywords: ["Go"] }] })).not.toContain("skill");
  });

  it.each([
    [{ basics: "Ana", skills: [{ name: "Go" }] }, []],
    [{ basics: { location: "Lyon" } }, ["email", "phone", "skill"]],
    [{ skills: "Go" }, ["email", "phone", "location"]],
    [{ work: "Acme" }, ["email", "phone", "location", "skill"]],
    [{ work: [3] }, ["email", "phone", "location", "skill"]],
    ["resume", []],
    [null, []],
  ])("leaves wrong-typed data to the warnings: %j", (resume, expected) => {
    expect(kinds(resume)).toEqual(expected);
  });
});

describe("stepStatuses with suggestions", () => {
  it("leaves a filled step without warnings incomplete while a suggestion is open", () => {
    const resume: Resume = {
      basics: { name: "Ana Torres", email: "ana@example.org" },
    };
    expect(stepStatuses(resume, indexWarnings([], resume)).personal).toEqual({
      warnings: 0,
      suggestions: 2,
      complete: false,
    });
  });
});

describe("stepSuggestionItems", () => {
  it("lists nothing for a finished CV", () => {
    const resume = fixtures["/tests/fixtures/junior.json"];
    expect(resume).toBeDefined();
    expect(stepSuggestionItems(resume, "personal")).toEqual([]);
    expect(stepSuggestionItems(resume, "work")).toEqual([]);
  });

  it("keeps a step's suggestions in field order", () => {
    expect(stepSuggestionItems({}, "personal").map(({ text }) => text)).toEqual(
      ["Add your email", "Add your phone number", "Add your city or country"],
    );
  });

  it("names the entry a job suggestion belongs to", () => {
    const resume: Resume = { work: [{ position: "Intern", name: "Acme" }] };
    expect(stepSuggestionItems(resume, "work")).toEqual([
      {
        path: ["work", 0, "startDate"],
        text: "Intern · Acme: add the start date",
        target: "field",
        entry: { key: "work", index: 0 },
        hold: "work[0].startDate",
      },
    ]);
  });

  it("sends a skill suggestion to the add button", () => {
    expect(stepSuggestionItems({}, "skills")[0]?.target).toBe("add");
  });

  it("puts nothing on steps without suggested fields", () => {
    expect(stepSuggestionItems({}, "summary")).toEqual([]);
  });
});

describe("field helpers", () => {
  it("tries the longest field name first", () => {
    expect(fieldTargets(["work", 0, "highlights", 2])).toEqual([
      "work[0].highlights[2]",
      "work[0].highlights",
      "work[0]",
      "work",
    ]);
  });

  it.each([
    [["work", 2, "startDate"], { key: "work", index: 2 }],
    [["basics", "profiles", 1, "url"], { key: "basics.profiles", index: 1 }],
    [["basics", "email"], undefined],
    [["volunteer", 0, "name"], undefined],
  ] as const)("finds the entry of %j", (path, ref) => {
    expect(entryRef(path)).toEqual(ref);
  });
});

function suggestionAt(
  step: "personal" | "skills",
  position: number,
): SuggestionItem {
  const found = stepSuggestionItems({}, step)[position];
  if (!found) {
    throw new Error(`no suggestion ${position} on ${step}`);
  }
  return found;
}

describe("held suggestions", () => {
  const email = suggestionAt("personal", 0);
  const phone = suggestionAt("personal", 1);
  const location = suggestionAt("personal", 2);
  const skill = suggestionAt("skills", 0);

  it.each([
    [phone, "basics.phone", true],
    [phone, "basics.email", false],
    [phone, null, false],
    [location, "basics.location.city", true],
    [location, "basics.location.countryCode", true],
    [location, "basics.locations", false],
    [skill, "skills[0].name", true],
  ] as const)("holds %j while %s has focus", (item, focused, held) => {
    expect(isHeldBy(item, focused)).toBe(held);
  });

  it("keeps a resolved line in place while its field has focus", () => {
    const shown = [email, phone, location];
    expect(withHeldItems(shown, [email, location], "basics.phone")).toEqual(
      shown,
    );
  });

  it("drops a resolved line once focus leaves its field", () => {
    expect(
      withHeldItems([email, phone, location], [email, location], null),
    ).toEqual([email, location]);
  });

  it("never holds a line that was not shown", () => {
    expect(withHeldItems([], [email], "basics.phone")).toEqual([email]);
  });
});
