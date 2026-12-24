import { describe, expect, it } from "vitest";

import { accentChoice, parseHexColor } from "#/features/design/accent-color";
import { ACCENT_OPTIONS, CUSTOM_ACCENT } from "#/features/design/constants";
import {
  ACCENT_COLORS,
  DEFAULT_ACCENT_COLOR,
  TEMPLATE_IDS,
} from "#/features/resume/constants";
import { isAccentHardToRead } from "#/features/templates/color-contrast";

const COLORS = Object.values(ACCENT_COLORS);

describe("the accent colors on offer", () => {
  it("lists every color once", () => {
    expect(ACCENT_OPTIONS.map(({ value }) => value)).toEqual(COLORS);
    expect(new Set(COLORS).size).toBe(COLORS.length);
  });

  it("includes the default color", () => {
    expect(COLORS).toContain(DEFAULT_ACCENT_COLOR);
  });

  it.each(COLORS)("stores %s the way a typed color is stored", (color) => {
    expect(parseHexColor(color)).toBe(color);
  });

  it.each(
    TEMPLATE_IDS.flatMap((id) => COLORS.map((color) => [color, id] as const)),
  )("%s is readable in the %s template", (color, templateId) => {
    expect(isAccentHardToRead(color, templateId)).toBe(false);
  });
});

describe("accentChoice", () => {
  it.each(COLORS)("gives %s its own swatch", (color) => {
    expect(accentChoice(color)).toBe(color);
  });

  it.each([["#c0392b"], ["#7e22cf"]])("gives %s Custom", (color) => {
    expect(accentChoice(color)).toBe(CUSTOM_ACCENT);
  });
});

describe("parseHexColor", () => {
  it.each([
    ["#C0392B", "#c0392b"],
    ["c0392b", "#c0392b"],
    ["  #2563eb ", "#2563eb"],
  ])("reads %j as %s", (text, color) => {
    expect(parseHexColor(text)).toBe(color);
  });

  it.each([[""], ["#abc"], ["red"], ["#c0392g"], ["##c0392b"]])(
    "rejects %j",
    (text) => {
      expect(parseHexColor(text)).toBeUndefined();
    },
  );
});
