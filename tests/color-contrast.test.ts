import { describe, expect, it } from "vitest";

import {
  contrastOnWhite,
  isAccentHardToRead,
} from "#/features/templates/color-contrast";

const PRECISION = 2;

describe("contrastOnWhite", () => {
  it.each([
    ["#ffffff", 1],
    ["#000000", 21],
    ["#2563eb", 5.17],
    ["#16a34a", 3.3],
    ["#ff0000", 4],
    ["#767676", 4.54],
  ])("gives %s a ratio of %s", (color, ratio) => {
    expect(contrastOnWhite(color)).toBeCloseTo(ratio, PRECISION);
  });
});

describe("isAccentHardToRead", () => {
  it.each([
    ["#16a34a", "default", true],
    ["#767676", "default", false],
    ["#16a34a", "classic", false],
    ["#ffffff", "classic", false],
  ] as const)("for %s in the %s template is %s", (color, templateId, hard) => {
    expect(isAccentHardToRead(color, templateId)).toBe(hard);
  });
});
