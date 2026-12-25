import { describe, expect, it } from "vitest";

import { factsOf } from "#/features/fact-check/field-rules";

function kinds(resume: unknown) {
  return factsOf(resume).map(({ path, kind }) => [path.join("."), kind]);
}

describe("factsOf", () => {
  it("gives every value its place and its rule", () => {
    expect(
      kinds({
        basics: { name: "Priya", location: { countryCode: "GB" } },
        work: [{ type: "full-time", highlights: ["One", "Two"] }],
        skills: [{ name: "Tools", keywords: ["Word"] }],
        languages: [{ language: "French", scale: { level: "B2" } }],
      }),
    ).toEqual([
      ["basics.name", "name"],
      ["basics.location.countryCode", "country"],
      ["work.0.type", "jobType"],
      ["work.0.highlights.0", "sentence"],
      ["work.0.highlights.1", "sentence"],
      ["skills.0.name", "skill"],
      ["skills.0.keywords.0", "skill"],
      ["languages.0.language", "name"],
      ["languages.0.scale.level", "text"],
    ]);
  });

  it("compares a field without a rule as a sentence", () => {
    expect(kinds({ work: [{ somethingNew: "Value" }] })).toEqual([
      ["work.0.somethingNew", "sentence"],
    ]);
  });

  it("leaves out empty values and what is not from the CV", () => {
    expect(
      kinds({
        $schema: "https://example.com",
        meta: { version: "1" },
        basics: { name: " ", label: "" },
        languages: [{ scale: { framework: "CEFR" } }],
      }),
    ).toEqual([]);
  });

  it("gives each value the entry it belongs to", () => {
    const work = [{ name: "Acme" }, { name: "Fenwick" }];
    expect(factsOf({ work }).map(({ entry }) => entry)).toEqual(work);
  });
});
