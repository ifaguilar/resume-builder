import conformanceManifest from "@jsonresume/schema/conformance/manifest.json";
import careerChanger from "@jsonresume/schema/examples/career-changer.resume.json";
import newGrad from "@jsonresume/schema/examples/new-grad.resume.json";
import seniorEngineer from "@jsonresume/schema/examples/senior-engineer.resume.json";
import officialPackage from "@jsonresume/schema/package.json";
import officialSample from "@jsonresume/schema/sample.resume.json";
import officialSchema from "@jsonresume/schema/schema.json";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  JSON_RESUME_SCHEMA_VERSION,
  WARNING_MESSAGES,
} from "#/features/resume/constants";
import { resumeSchema } from "#/features/resume/resume-schema";
import {
  DEFAULT_SETTINGS,
  settingsSchema,
} from "#/features/resume/settings-schema";
import { validateResume } from "#/features/resume/validate-resume";

const fixtures = import.meta.glob<unknown>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

const CONFORMANCE_ROOT = "/node_modules/@jsonresume/schema/conformance/";
const conformanceDocuments = import.meta.glob<unknown>(
  "/node_modules/@jsonresume/schema/conformance/resume/**/*.json",
  { eager: true, import: "default" },
);
const resumeCases = conformanceManifest.cases
  .filter((entry) => entry.schema === "resume")
  .map(({ file, valid }) => ({
    file,
    valid,
    document: conformanceDocuments[`${CONFORMANCE_ROOT}${file}`],
  }));
const UNKNOWN_PROPERTIES_CASE = "resume/valid/unknown-properties.json";
const NUMBER_READ_AS_TEXT_CASES = new Set([
  "resume/invalid/name-number.json",
  "resume/invalid/date-number.json",
  "resume/invalid/highlights-numbers.json",
  "resume/invalid/meta-language-number.json",
]);

type JsonObject = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function childObject(node: JsonObject, key: string): JsonObject {
  const value = node[key];
  return isJsonObject(value) ? value : {};
}

function childList(node: JsonObject, key: string): unknown[] {
  const value = node[key];
  return Array.isArray(value) ? value : [];
}

function propertyPaths(root: unknown): Set<string> {
  if (!isJsonObject(root)) {
    throw new Error("Not a JSON Schema object");
  }
  const definitions = {
    ...childObject(root, "definitions"),
    ...childObject(root, "$defs"),
  };
  const paths = new Set<string>();

  const resolve = (node: JsonObject): JsonObject => {
    const ref = node.$ref;
    if (typeof ref !== "string") {
      return node;
    }
    const target = definitions[ref.split("/").at(-1) ?? ""];
    if (!isJsonObject(target)) {
      throw new Error(`Unresolved $ref ${ref}`);
    }
    return resolve(target);
  };

  const walk = (raw: unknown, prefix: string) => {
    if (!isJsonObject(raw)) {
      return;
    }
    const node = resolve(raw);
    for (const branch of [
      ...childList(node, "anyOf"),
      ...childList(node, "oneOf"),
    ]) {
      walk(branch, prefix);
    }
    walk(node.items, `${prefix}[]`);
    for (const [key, child] of Object.entries(
      childObject(node, "properties"),
    )) {
      const path = prefix ? `${prefix}.${key}` : key;
      paths.add(path);
      walk(child, path);
    }
  };

  walk(root, "");
  return paths;
}

function majorMinor(version: string): string {
  return version.split(".").slice(0, 2).join(".");
}

function warningsOf(input: unknown) {
  return validateResume(input).warnings;
}

describe("fixtures", () => {
  it("finds all six fixtures", () => {
    expect(Object.keys(fixtures)).toHaveLength(6);
  });

  it.each(Object.entries(fixtures))("%s has no warnings", (_name, fixture) => {
    expect(warningsOf(fixture)).toEqual([]);
  });
});

describe("official JSON Resume conformance", () => {
  it.each([
    ["sample.resume.json", officialSample],
    ["career-changer", careerChanger],
    ["new-grad", newGrad],
    ["senior-engineer", seniorEngineer],
  ])("%s has no warnings", (_name, resume) => {
    expect(warningsOf(resume)).toEqual([]);
  });

  it("mirrors every field of the installed official schema", () => {
    expect(propertyPaths(z.toJSONSchema(resumeSchema))).toEqual(
      propertyPaths(officialSchema),
    );
  });

  it("targets the installed schema version", () => {
    expect(majorMinor(officialPackage.version)).toBe(
      majorMinor(JSON_RESUME_SCHEMA_VERSION),
    );
  });
});

describe("official conformance suite", () => {
  it("loads every resume case in the manifest", () => {
    expect(resumeCases.length).toBeGreaterThan(0);
    expect(
      resumeCases
        .filter(({ document }) => document === undefined)
        .map(({ file }) => file),
    ).toEqual([]);
  });

  it.each(
    resumeCases.filter(
      ({ valid, file }) => valid && file !== UNKNOWN_PROPERTIES_CASE,
    ),
  )("$file has no warnings", ({ document }) => {
    expect(warningsOf(document)).toEqual([]);
  });

  it("warns about each unknown property and keeps the data", () => {
    const document = resumeCases.find(
      ({ file }) => file === UNKNOWN_PROPERTIES_CASE,
    )?.document;
    const before = structuredClone(document);
    expect(warningsOf(document)).toEqual([
      {
        path: ["basics", "favouriteNumber"],
        message: WARNING_MESSAGES.unknownKey("favouriteNumber"),
      },
      {
        path: ["work", 0, "teamSize"],
        message: WARNING_MESSAGES.unknownKey("teamSize"),
      },
      { path: ["x-tool"], message: WARNING_MESSAGES.unknownKey("x-tool") },
    ]);
    expect(document).toEqual(before);
  });

  it.each(
    resumeCases.filter(({ file }) => NUMBER_READ_AS_TEXT_CASES.has(file)),
  )("$file reads its numbers as text", ({ document }) => {
    expect(warningsOf(document)).toEqual([]);
  });

  it.each(
    resumeCases.filter(
      ({ valid, file }) => !valid && !NUMBER_READ_AS_TEXT_CASES.has(file),
    ),
  )("$file warns", ({ document }) => {
    expect(warningsOf(document)).not.toEqual([]);
  });
});

const fieldNames = [
  ...new Set(
    [...propertyPaths(officialSchema)].map(
      (path) => path.split(/[.[\]]+/).findLast((part) => part !== "") ?? "",
    ),
  ),
];

describe("validateResume", () => {
  it("accepts an empty resume", () => {
    expect(warningsOf({})).toEqual([]);
  });

  it.each([null, [], "resume", 1])(
    "warns once when the input is %j",
    (input) => {
      expect(warningsOf(input)).toEqual([
        { path: [], message: WARNING_MESSAGES.notAnObject() },
      ]);
    },
  );

  it("reports unknown keys at their full path and keeps the data unchanged", () => {
    const input = {
      nickname: "Jo",
      basics: { name: "Jo", twitter: "@jo" },
      work: [{ name: "A" }, { name: "B", salary: 1 }],
    };
    const before = structuredClone(input);
    expect(warningsOf(input)).toEqual(
      expect.arrayContaining([
        {
          path: ["nickname"],
          message: WARNING_MESSAGES.unknownKey("nickname"),
        },
        {
          path: ["basics", "twitter"],
          message: WARNING_MESSAGES.unknownKey("twitter"),
        },
        {
          path: ["work", 1, "salary"],
          message: WARNING_MESSAGES.unknownKey("salary"),
        },
      ]),
    );
    expect(warningsOf(input)).toHaveLength(3);
    expect(input).toEqual(before);
  });

  it("never warns about custom data", () => {
    const resume = {
      custom: { tool: { nested: [1, { deep: true }] } },
      basics: { custom: { anything: "goes" } },
      skills: [{ name: "Go", custom: { years: 5 } }],
    };
    expect(warningsOf(resume)).toEqual([]);
  });

  it("warns about a bad email", () => {
    expect(warningsOf({ basics: { email: "not-an-email" } })).toEqual([
      { path: ["basics", "email"], message: WARNING_MESSAGES.email() },
    ]);
  });

  it.each([[null], [true], [[]], [{}]])(
    "names the format of an email, url or date that is %j",
    (value) => {
      expect(
        warningsOf({
          basics: { email: value, url: value },
          work: [{ startDate: value }],
        }),
      ).toEqual([
        { path: ["basics", "email"], message: WARNING_MESSAGES.email() },
        { path: ["basics", "url"], message: WARNING_MESSAGES.url() },
        { path: ["work", 0, "startDate"], message: WARNING_MESSAGES.date() },
      ]);
    },
  );

  it("doesn't warn about a number that reads correctly", () => {
    const resume = {
      basics: { name: 42, phone: 5550142, location: { postalCode: 28001 } },
      work: [{ name: 3, startDate: 2020, location: 5, highlights: [1, "b"] }],
      skills: [{ name: "Tools", keywords: [365] }],
    };
    const before = structuredClone(resume);
    expect(warningsOf(resume)).toEqual([]);
    expect(resume).toEqual(before);
  });

  it("warns about a number that isn't in the field's format", () => {
    expect(
      warningsOf({
        basics: { email: 5, url: 7 },
        work: [{ startDate: 20 }],
        projects: [{ highlights: 5 }],
      }),
    ).toEqual([
      { path: ["basics", "email"], message: WARNING_MESSAGES.email() },
      { path: ["basics", "url"], message: WARNING_MESSAGES.url() },
      { path: ["work", 0, "startDate"], message: WARNING_MESSAGES.date() },
      { path: ["projects", 0, "highlights"], message: WARNING_MESSAGES.list() },
    ]);
  });

  it("never shows Zod's own wording", () => {
    const wrongValues = [null, 5, true, "text", [], {}, [5, null, {}]];
    const contents = wrongValues.flatMap((value): unknown[] => {
      const entries = fieldNames.map((name) => ({ [name]: value }));
      return [value, [value]].concat(
        entries,
        entries.map((entry) => [entry]),
      );
    });
    const inputs = Object.keys(resumeSchema.shape).flatMap((key) =>
      contents.map((content) => ({ [key]: content })),
    );
    const zodMessages = new Set(
      inputs.flatMap((input) =>
        (resumeSchema.safeParse(input).error?.issues ?? [])
          .map(({ message }) => message)
          .filter((message) => message.startsWith("Invalid input")),
      ),
    );
    const shown = inputs.flatMap((input) =>
      warningsOf(input).map(({ message }) => message),
    );
    expect(zodMessages.size).toBeGreaterThan(0);
    expect(shown.filter((message) => zodMessages.has(message))).toEqual([]);
  });

  it("names the format each kind of field expects", () => {
    expect(
      warningsOf({
        basics: { name: true, custom: "text" },
        work: "Acme",
        education: [5],
        projects: [{ skills: [true] }],
        references: [{ availableOnRequest: "yes" }],
      }),
    ).toEqual([
      { path: ["basics", "name"], message: WARNING_MESSAGES.text() },
      { path: ["basics", "custom"], message: WARNING_MESSAGES.fields() },
      { path: ["work"], message: WARNING_MESSAGES.list() },
      { path: ["education", 0], message: WARNING_MESSAGES.fields() },
      {
        path: ["references", 0, "availableOnRequest"],
        message: WARNING_MESSAGES.yesOrNo(),
      },
      { path: ["projects", 0, "skills", 0], message: WARNING_MESSAGES.skill() },
    ]);
  });

  it("treats empty email, url and date fields as not filled in", () => {
    const resume = {
      basics: { email: "", url: "" },
      work: [{ startDate: "", endDate: "", url: "" }],
    };
    expect(warningsOf(resume)).toEqual([]);
  });

  it.each(["www.example.com", "javascript:alert(1)", "mailto:a@example.com"])(
    "warns about the url %s",
    (url) => {
      expect(warningsOf({ basics: { url } })).toEqual([
        { path: ["basics", "url"], message: WARNING_MESSAGES.url() },
      ]);
    },
  );

  it.each(["2023-4", "23-04", "2023-13", "2023-04-1", "April 2023"])(
    "warns about the malformed date %s",
    (startDate) => {
      expect(warningsOf({ work: [{ startDate }] })).toEqual([
        { path: ["work", 0, "startDate"], message: WARNING_MESSAGES.date() },
      ]);
    },
  );

  it.each(["2023-02-30", "2023-04-31", "2023-02-29"])(
    "warns once about the nonexistent date %s",
    (date) => {
      expect(warningsOf({ awards: [{ date }] })).toEqual([
        {
          path: ["awards", 0, "date"],
          message: WARNING_MESSAGES.nonexistentDate(),
        },
      ]);
    },
  );

  it.each(["2023", "2023-04", "2024-02-29"])(
    "accepts the date %s",
    (startDate) => {
      expect(warningsOf({ work: [{ startDate }] })).toEqual([]);
    },
  );

  it("reports a wrong field inside an entry location object", () => {
    expect(warningsOf({ work: [{ location: { city: true } }] })).toEqual([
      { path: ["work", 0, "location", "city"], message: expect.any(String) },
    ]);
  });

  it("reports an unknown key inside an entry location object", () => {
    expect(
      warningsOf({ volunteer: [{ location: { city: "x", zip: "1" } }] }),
    ).toEqual([
      {
        path: ["volunteer", 0, "location", "zip"],
        message: WARNING_MESSAGES.unknownKey("zip"),
      },
    ]);
  });

  it("warns when an entry location is neither text nor an address", () => {
    expect(warningsOf({ education: [{ location: true }] })).toEqual([
      {
        path: ["education", 0, "location"],
        message: WARNING_MESSAGES.location(),
      },
    ]);
  });

  it("allows extra string identifiers on publications", () => {
    expect(
      warningsOf({ publications: [{ identifiers: { ssrn: "123" } }] }),
    ).toEqual([]);
  });

  it("accepts skill references as names or skill objects", () => {
    expect(
      warningsOf({
        work: [{ skills: ["go", { name: "Rust", level: "Expert" }] }],
        projects: [{ skills: [{ keywords: ["tokio"] }] }],
      }),
    ).toEqual([]);
  });

  it("reports an unknown key inside a skill reference object", () => {
    expect(
      warningsOf({ work: [{ skills: [{ name: "Go", years: 5 }] }] }),
    ).toEqual([
      {
        path: ["work", 0, "skills", 0, "years"],
        message: WARNING_MESSAGES.unknownKey("years"),
      },
    ]);
  });

  it("warns about basics.pronouns, which the schema no longer has", () => {
    expect(warningsOf({ basics: { pronouns: "they/them" } })).toEqual([
      {
        path: ["basics", "pronouns"],
        message: WARNING_MESSAGES.unknownKey("pronouns"),
      },
    ]);
  });

  it("reports wrong types at their path", () => {
    expect(warningsOf({ work: [{ highlights: "Did things" }] })).toEqual([
      { path: ["work", 0, "highlights"], message: expect.any(String) },
    ]);
  });
});

describe("settings", () => {
  it("accepts the default settings", () => {
    expect(settingsSchema.safeParse(DEFAULT_SETTINGS).success).toBe(true);
  });
});
