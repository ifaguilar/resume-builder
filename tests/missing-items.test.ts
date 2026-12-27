import { describe, expect, it } from "vitest";

import { entryRef, fieldTargets } from "#/features/resume-form/field-targets";
import { missingItems } from "#/features/resume-form/missing-items";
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

function openKinds(resume: unknown, added = BOTH): string[] {
  return missingItems(resume, added).map((item) => item.kind);
}

function itemOf(resume: unknown, kind: string, added = BOTH) {
  return missingItems(resume, added).find((item) => item.kind === kind);
}

describe("missingItems", () => {
  it.each(SETS)("asks only for the added sections with %s", (set, added) => {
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
  ])("finds nothing missing in %s", (path) => {
    const resume = fixtures[path];
    expect(resume).toBeDefined();
    expect(openKinds(resume)).toEqual([]);
  });

  it("asks for a job while there is none", () => {
    const job = itemOf({ work: [] }, "job");
    expect(job).toMatchObject({ target: "add", path: ["work"] });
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
    expect(openKinds(resume)).not.toContain("position");
    expect(itemOf(resume, "startDate")).toMatchObject({
      path: ["work", 1, "startDate"],
    });
  });

  it("ignores a second job once one is complete", () => {
    const job = { position: "Engineer", name: "Acme", startDate: "2020-01" };
    const kinds = openKinds({ work: [job, { name: "Beta" }] });
    expect(kinds).not.toContain("position");
    expect(kinds).not.toContain("startDate");
  });

  it("skips career breaks", () => {
    const resume = {
      work: [{ type: CAREER_BREAK_TYPE, summary: "Travel", startDate: "2020" }],
    };
    expect(openKinds(resume)).toContain("job");
  });

  it("counts a degree or a field of study for the degree", () => {
    const area = { education: [{ institution: "UNI", area: "Physics" }] };
    expect(openKinds(area)).not.toContain("degree");
    expect(openKinds(area)).toContain("graduation");
    expect(itemOf({ education: [{}] }, "degree")?.path).toEqual([
      "education",
      0,
      "studyType",
    ]);
  });

  it("treats whitespace as empty", () => {
    expect(openKinds({ basics: { name: "  ", email: "\n" } })).toEqual(
      expect.arrayContaining(["name", "email"]),
    );
  });

  it.each([[{ city: "Lima" }], [{ countryCode: "PE" }]])(
    "counts a city or a country alone: %j",
    (location) => {
      expect(openKinds({ basics: { location } })).not.toContain("location");
    },
  );

  it("counts a skill category with only keywords", () => {
    expect(openKinds({ skills: [{ keywords: ["SQL"] }] })).not.toContain(
      "skill",
    );
    expect(openKinds({ skills: [{ keywords: [" "] }] })).toContain("skill");
  });

  it.each([
    [null],
    ["text"],
    [{ basics: "Ana", work: "job", education: { a: 1 }, skills: 3 }],
    [{ basics: { location: "Lima" }, work: [null, 4, "x"] }],
  ])("never throws on wrong types: %j", (resume) => {
    expect(openKinds(resume)).toEqual(openKinds({}));
  });

  it("sends each line to its field or its add button", () => {
    expect(itemOf({}, "skill")).toMatchObject({
      target: "add",
      path: ["skills"],
    });
    expect(itemOf({}, "location")).toMatchObject({
      target: "field",
      path: ["basics", "location", "city"],
    });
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
