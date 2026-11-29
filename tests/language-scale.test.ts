import { describe, expect, it } from "vitest";

import {
  cefrLevel,
  formatLanguageScale,
} from "#/features/languages/language-scale";

describe("formatLanguageScale", () => {
  it.each([
    [{ framework: "CEFR", level: "C1" }, "C1"],
    [{ framework: "cefr", level: " B2 " }, "B2"],
    [{ level: "A2" }, "A2"],
    [{ framework: "JLPT", level: "N2" }, "JLPT N2"],
    [{ framework: "ILR", level: "3+" }, "ILR 3+"],
    [{ framework: "CEFR" }, ""],
    [{ framework: "CEFR", level: 2 }, "2"],
    ["C1", ""],
    [undefined, ""],
  ])("writes %j as %j", (scale, text) => {
    expect(formatLanguageScale(scale)).toBe(text);
  });
});

describe("cefrLevel", () => {
  it.each([
    [{ framework: "CEFR", level: "C1" }, "C1"],
    [{ level: "b2" }, "B2"],
    [{ framework: "CEFR", level: "C1+" }, undefined],
    [{ framework: "JLPT", level: "N2" }, undefined],
    [{}, undefined],
    [undefined, undefined],
  ])("reads %j as %j", (scale, level) => {
    expect(cefrLevel(scale)).toBe(level);
  });
});
