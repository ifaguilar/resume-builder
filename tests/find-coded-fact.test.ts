import { describe, expect, it } from "vitest";

import {
  findCountry,
  findDate,
  findJobType,
  findPhone,
} from "#/features/fact-check/find-coded-fact";
import { sourceOf } from "#tests/source-of";

describe("findDate", () => {
  it.each([
    ["2021-04", "April 2021", undefined],
    ["2021", "April 2021", undefined],
    ["2021-04", "2021", "month"],
    ["2021-05", "April 2021", "missing"],
    ["2022-04", "April 2021", "missing"],
    ["sometime", "April 2021", "missing"],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findDate(sourceOf(line), value).reason).toBe(reason);
  });
});

describe("findPhone", () => {
  it.each([
    ["+1 555 010 4417", "+1 (555) 010-4417", undefined],
    ["555.010.4417", "(555) 010-4417", undefined],
    ["+44 20 7946 0011", "+44 (0)20 7946 0011", undefined],
    ["+34 600 000 123", "0034 600 000 123", undefined],
    ["+1 555 010 4417", "(555) 010-4417", "prefix"],
    ["+49 170 0000482", "0170 0000482", "prefix"],
    ["555 010 4417", "+1 555 010 4417", "shortened"],
    ["555 010 4418", "555 010 4417", "missing"],
    ["010 4417", "555 010 4417", "missing"],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findPhone(sourceOf(line), value).reason).toBe(reason);
  });
});

describe("findCountry", () => {
  it.each([
    ["DE", "Köln, Deutschland", undefined],
    ["DE", "Cologne, Germany", undefined],
    ["DE", "Colonia, Alemania", undefined],
    ["DE", "Cologne, Allemagne", undefined],
    ["US", "Austin, USA", undefined],
    ["GB", "Leeds, UK", undefined],
    ["US", "Contact us today", "missing"],
    ["FR", "Köln, Deutschland", "missing"],
    ["DE", "Profesora de Matemáticas", "missing"],
    ["Germany", "Cologne, Germany", undefined],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findCountry(sourceOf(line), value).reason).toBe(reason);
  });
});

describe("findJobType", () => {
  it.each([
    ["full-time", "Full-time", undefined],
    ["full-time", "Tiempo completo", undefined],
    ["full-time", "Part-time", "missing"],
    ["full-time", "Store Manager", "missing"],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findJobType(sourceOf(line), value).reason).toBe(reason);
  });
});
