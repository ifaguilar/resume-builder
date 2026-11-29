import { describe, expect, it } from "vitest";

import { CV_WORDS } from "#/features/languages/constants";
import {
  employmentTypeInput,
  employmentTypeLabel,
  employmentTypeValue,
} from "#/features/languages/employment-type";

describe("employmentTypeLabel", () => {
  it.each([
    ["en", "Contract"],
    ["es", "Por contrato"],
    ["fr", "Contrat"],
    ["de", "Projektvertrag"],
  ] as const)("draws a spec value in %s as %j", (language, label) => {
    expect(employmentTypeLabel("contract", CV_WORDS[language])).toBe(label);
  });

  it("keeps free text and combinations as typed, trimmed", () => {
    expect(employmentTypeLabel(" Part-time contract ", CV_WORDS.en)).toBe(
      "Part-time contract",
    );
    expect(employmentTypeLabel("Seasonal", CV_WORDS.de)).toBe("Seasonal");
  });

  it("draws nothing for a missing or wrong-typed value", () => {
    expect(employmentTypeLabel(undefined, CV_WORDS.en)).toBe("");
    expect(employmentTypeLabel(3, CV_WORDS.en)).toBe("3");
  });
});

describe("employmentTypeInput", () => {
  it("shows a spec value's label and free text untrimmed", () => {
    expect(employmentTypeInput("full-time", CV_WORDS.fr)).toBe("Temps plein");
    expect(employmentTypeInput("Contract ", CV_WORDS.en)).toBe("Contract ");
  });
});

describe("employmentTypeValue", () => {
  it.each([
    ["Contract", "contract"],
    [" part-TIME ", "part-time"],
    ["freelance", "freelance"],
  ])("stores %j as %j in English", (text, value) => {
    expect(employmentTypeValue(text, CV_WORDS.en)).toBe(value);
  });

  it("matches labels in the CV's language only", () => {
    expect(employmentTypeValue("Teilzeit", CV_WORDS.de)).toBe("part-time");
    expect(employmentTypeValue("Teilzeit", CV_WORDS.en)).toBe("Teilzeit");
    expect(employmentTypeValue("pasantía", CV_WORDS.es)).toBe("internship");
  });

  it("keeps other text as typed", () => {
    expect(employmentTypeValue("Part-time contract", CV_WORDS.en)).toBe(
      "Part-time contract",
    );
  });
});
