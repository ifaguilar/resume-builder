import { describe, expect, it } from "vitest";

import {
  completeness,
  fieldGains,
  sameFieldGains,
  stepGain,
} from "#/features/resume-form/completeness";
import { COMPLETENESS_WEIGHTS } from "#/features/resume-form/constants";
import { entryRef, fieldTargets } from "#/features/resume-form/field-targets";
import { CAREER_BREAK_TYPE } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

const BOTH: Settings["addedSections"] = ["work", "education"];
const SETS: [string, Settings["addedSections"]][] = [
  ["both", BOTH],
  ["work", ["work", "projects"]],
  ["education", ["education"]],
  ["neither", []],
];

const FULL_BASICS = {
  name: "Ana Torres",
  label: "Engineer",
  email: "ana@example.com",
  phone: "+1 555 0100",
  location: { city: "Lima" },
  summary: "Builds things.",
};

function openKinds(resume: unknown, added = BOTH): string[] {
  return completeness(resume, added)
    .items.filter((item) => !item.done)
    .map((item) => item.kind);
}

function itemOf(resume: unknown, kind: string, added = BOTH) {
  return completeness(resume, added).items.find((item) => item.kind === kind);
}

function gainsOf(resume: unknown) {
  return fieldGains(completeness(resume, BOTH).items);
}

describe("COMPLETENESS_WEIGHTS", () => {
  it.each(Object.entries(COMPLETENESS_WEIGHTS))(
    "adds up to 100 in steps of 5 for %s",
    (_set, weights) => {
      const values = Object.values(weights);
      expect(values.reduce<number>((sum, value) => sum + value, 0)).toBe(100);
      expect(values.every((value) => value % 5 === 0)).toBe(true);
    },
  );
});

describe("completeness", () => {
  it.each(SETS)("starts an empty CV at 0%% with %s", (_set, added) => {
    const { percent, items } = completeness({}, added);
    expect(percent).toBe(0);
    expect(items.reduce((sum, item) => sum + item.points, 0)).toBe(100);
  });

  it.each(SETS)("counts each added section with %s", (set, added) => {
    const kinds = openKinds({}, added);
    expect(kinds.includes("job")).toBe(set === "both" || set === "work");
    expect(kinds.includes("education")).toBe(
      set === "both" || set === "education",
    );
  });

  it.each([
    "/tests/fixtures/junior.json",
    "/tests/fixtures/senior.json",
    "/tests/fixtures/spanish.json",
    "/tests/fixtures/french.json",
    "/tests/fixtures/german.json",
    "/src/features/sample/sample-resume.json",
  ])("rates %s 100%%", (path) => {
    const resume = fixtures[path];
    expect(resume).toBeDefined();
    expect(completeness(resume, BOTH).percent).toBe(100);
  });

  it("asks for a job worth its three fields while there is none", () => {
    const job = itemOf({ work: [] }, "job");
    expect(job).toMatchObject({ points: 25, target: "add", path: ["work"] });
  });

  it("lists an empty job's fields, so typing in it keeps the lines", () => {
    expect(openKinds({ work: [{}, { highlights: ["x"] }] })).toEqual(
      expect.arrayContaining(["position", "company", "startDate"]),
    );
    expect(itemOf({ work: [{}] }, "position")?.path).toEqual([
      "work",
      0,
      "position",
    ]);
  });

  it("reads the job with the most fields, the earlier one on a tie", () => {
    const resume = {
      work: [
        { position: "Intern" },
        { position: "Engineer", name: "Acme" },
        { name: "Beta", startDate: "2020-01" },
      ],
    };
    expect(itemOf(resume, "position")?.path).toEqual(["work", 1, "position"]);
    expect(itemOf(resume, "startDate")).toMatchObject({
      path: ["work", 1, "startDate"],
      done: false,
    });
  });

  it("keeps the score when a second job starts", () => {
    const job = { position: "Engineer", name: "Acme", startDate: "2020-01" };
    const one = completeness({ work: [job] }, BOTH).percent;
    const two = completeness({ work: [job, { name: "Beta" }] }, BOTH).percent;
    expect(one).toBe(25);
    expect(two).toBe(one);
  });

  it("skips career breaks", () => {
    const resume = {
      work: [{ type: CAREER_BREAK_TYPE, summary: "Travel", startDate: "2020" }],
    };
    expect(openKinds(resume)).toContain("job");
  });

  it("counts a degree or a field of study for the degree", () => {
    const area = { education: [{ institution: "UNI", area: "Physics" }] };
    expect(itemOf(area, "degree")).toMatchObject({
      done: true,
      path: ["education", 0, "studyType"],
    });
    expect(itemOf(area, "graduation")?.done).toBe(false);
  });

  it("treats whitespace as empty", () => {
    expect(openKinds({ basics: { name: "  ", email: "\n" } })).toEqual(
      expect.arrayContaining(["name", "email"]),
    );
  });

  it.each([[{ city: "Lima" }], [{ countryCode: "PE" }]])(
    "counts a city or a country alone: %j",
    (location) => {
      expect(itemOf({ basics: { location } }, "location")?.done).toBe(true);
    },
  );

  it("counts a skill category with only keywords", () => {
    expect(itemOf({ skills: [{ keywords: ["SQL"] }] }, "skill")?.done).toBe(
      true,
    );
    expect(itemOf({ skills: [{ keywords: [" "] }] }, "skill")?.done).toBe(
      false,
    );
  });

  it.each([
    [null],
    ["text"],
    [{ basics: "Ana", work: "job", education: { a: 1 }, skills: 3 }],
    [{ basics: { location: "Lima" }, work: [null, 4, "x"] }],
  ])("never throws on wrong types: %j", (resume) => {
    expect(completeness(resume, BOTH).percent).toBe(0);
  });

  it("scores every filled field and sends lines to their fields", () => {
    const { percent, items } = completeness(
      { basics: FULL_BASICS, skills: [{ name: "Web" }] },
      ["work"],
    );
    expect(percent).toBe(75);
    expect(items.find((item) => item.kind === "skill")).toMatchObject({
      target: "add",
      path: ["skills"],
    });
    expect(items.find((item) => item.kind === "location")?.path).toEqual([
      "basics",
      "location",
      "city",
    ]);
  });

  it("sums a step's open points", () => {
    const { items } = completeness({ basics: { name: "Ana Torres" } }, BOTH);
    expect(stepGain(items, "personal")).toBe(20);
    expect(stepGain(items, "work")).toBe(25);
    expect(stepGain(items, "projects")).toBe(0);
  });
});

describe("field gains", () => {
  it("marks filled fields done and keeps their points", () => {
    const gains = gainsOf({ basics: { name: "Ana Torres" } });
    expect(gains.get("basics.name")).toEqual({ points: 10, done: true });
    expect(gains.get("basics.label")).toEqual({ points: 5, done: false });
  });

  it("leaves out lines that add an entry", () => {
    const names = [...gainsOf({}).keys()];
    expect(names).not.toContain("skills");
    expect(names).not.toContain("work");
    expect(names).not.toContain("education");
  });

  it("puts the location on its group", () => {
    const gains = gainsOf({ basics: { location: { countryCode: "PE" } } });
    expect(gains.get("basics.location")).toEqual({ points: 5, done: true });
    expect(gains.has("basics.location.city")).toBe(false);
  });

  it("names the fields of the job that counts", () => {
    const gains = gainsOf({
      work: [{ name: "Acme" }, { position: "Engineer", name: "Initech" }],
    });
    expect(gains.get("work[1].position")?.done).toBe(true);
    expect(gains.get("work[1].startDate")?.done).toBe(false);
    expect(gains.has("work[0].position")).toBe(false);
  });

  it("compares by name, points and state", () => {
    const empty = gainsOf({});
    expect(sameFieldGains(empty, gainsOf({}))).toBe(true);
    expect(sameFieldGains(empty, gainsOf({ basics: { name: "Ana" } }))).toBe(
      false,
    );
  });
});

describe("field targets", () => {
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
