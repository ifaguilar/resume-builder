import { afterEach, describe, expect, it } from "vitest";

import { completeness } from "#/features/resume-form/completeness";
import {
  missingBySection,
  missingText,
} from "#/features/resume-form/missing-by-section";
import type { StepId } from "#/features/resume-form/steps";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { baseLocale, overwriteGetLocale } from "#/paraglide/runtime.js";
import type { Locale } from "#/paraglide/runtime.js";

const BOTH: Settings["addedSections"] = ["work", "education"];
const STEPS: StepId[] = [
  "personal",
  "summary",
  "skills",
  "work",
  "education",
  "finish",
];

function missing(resume: unknown, steps = STEPS, added = BOTH) {
  return missingBySection(completeness(resume, added).items, steps);
}

describe("missingBySection", () => {
  it("groups what's missing by section", () => {
    const sections = missing({
      basics: { name: "Ana Torres", summary: "Builds things." },
      work: [{ position: "Engineer" }],
    });
    expect(sections.map(({ step, kinds }) => [step, kinds])).toEqual([
      ["personal", ["headline", "email", "phone", "location"]],
      ["skills", ["skill"]],
      ["work", ["company", "startDate"]],
      ["education", ["education"]],
    ]);
  });

  it("points at the first missing field of each section", () => {
    const [work] = missing({ work: [{ position: "Engineer" }] }, ["work"]);
    expect(work?.first.path).toEqual(["work", 0, "name"]);
  });

  it("follows the order of the form", () => {
    const steps: StepId[] = ["personal", "education", "work", "finish"];
    expect(missing({}, steps).map(({ step }) => step)).toEqual([
      "personal",
      "education",
      "work",
    ]);
  });

  it("asks for nothing from a section that isn't added", () => {
    const steps = STEPS.filter((step) => step !== "work");
    expect(
      missing({}, steps, ["education"]).map(({ step }) => step),
    ).not.toContain("work");
  });

  it("is empty once nothing is missing", () => {
    expect(
      missing({
        basics: {
          name: "Ana Torres",
          label: "Engineer",
          email: "ana@example.com",
          phone: "+1 555 0100",
          location: { city: "Lima" },
          summary: "Builds things.",
        },
        skills: [{ name: "Tools" }],
        work: [{ position: "Engineer", name: "Acme", startDate: "2020" }],
        education: [{ institution: "UNI", area: "Physics", endDate: "2019" }],
      }),
    ).toEqual([]);
  });
});

describe("missing texts", () => {
  afterEach(() => overwriteGetLocale(() => baseLocale));

  it.each<[Locale, string, string, string]>([
    [
      "en",
      "Headline, email, phone number",
      "thing still missing",
      "things still missing",
    ],
    [
      "es",
      "Titular, correo electrónico y número de teléfono",
      "dato por completar",
      "datos por completar",
    ],
    [
      "fr",
      "Titre, e-mail et numéro de téléphone",
      "élément manquant",
      "éléments manquants",
    ],
    [
      "de",
      "Berufsbezeichnung, E-Mail-Adresse und Telefonnummer",
      "Angabe fehlt noch",
      "Angaben fehlen noch",
    ],
  ])("reads naturally in %s", (locale, list, one, several) => {
    overwriteGetLocale(() => locale);
    expect(missingText(["headline", "email", "phone"])).toBe(list);
    expect(m.form_missing_title({ count: 1 })).toBe(one);
    expect(m.form_missing_title({ count: 5 })).toBe(several);
  });
});

describe("missing count", () => {
  afterEach(() => overwriteGetLocale(() => baseLocale));

  it.each<[Locale, string, string]>([
    ["en", "1 missing", "3 missing"],
    ["es", "Falta 1", "Faltan 3"],
    ["fr", "1 manquant", "3 manquants"],
    ["de", "1 fehlt", "3 fehlen"],
  ])("agrees with the number in %s", (locale, one, several) => {
    overwriteGetLocale(() => locale);
    expect(m.form_missing_count({ count: 1 })).toBe(one);
    expect(m.form_missing_count({ count: 3 })).toBe(several);
  });
});
