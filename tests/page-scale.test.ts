import { describe, expect, it } from "vitest";

import { CSS_PX_PER_PT } from "#/features/pdf-preview/constants";
import { pageScale } from "#/features/pdf-preview/page-scale";
import {
  fitPercent,
  zoomIn,
  zoomOut,
  zoomSteps,
} from "#/features/pdf-preview/zoom";

const LETTER_WIDTH_PT = 612;
const A4_WIDTH_PT = 595.28;

describe("pageScale", () => {
  it("fits the page to a narrow column", () => {
    expect(pageScale(438, LETTER_WIDTH_PT)).toBeCloseTo(438 / 612);
  });

  it("stops at the page's real size on a wide column", () => {
    expect(pageScale(1718, LETTER_WIDTH_PT)).toBe(CSS_PX_PER_PT);
    expect(pageScale(1718, A4_WIDTH_PT)).toBe(CSS_PX_PER_PT);
  });

  it("is exactly the real size when the column matches it", () => {
    expect(pageScale(816, LETTER_WIDTH_PT)).toBe(CSS_PX_PER_PT);
  });
});

describe("pageScale with a zoom", () => {
  it("draws a percentage of the real size, whatever the column", () => {
    expect(pageScale(438, LETTER_WIDTH_PT, 100)).toBe(CSS_PX_PER_PT);
    expect(pageScale(438, LETTER_WIDTH_PT, 200)).toBe(2 * CSS_PX_PER_PT);
  });
});

describe("fitPercent", () => {
  it("is the fit width as a share of the real size", () => {
    expect(fitPercent(465, LETTER_WIDTH_PT)).toBe(57);
  });

  it("stops at 100 on a wide column", () => {
    expect(fitPercent(1718, LETTER_WIDTH_PT)).toBe(100);
  });
});

describe("zoomSteps", () => {
  it("places the fit between the fixed steps", () => {
    expect(zoomSteps(57)).toEqual([50, 57, 75, 100, 125, 150, 175, 200]);
  });

  it("merges a fit that equals a step", () => {
    expect(zoomSteps(100)).toEqual([50, 75, 100, 125, 150, 175, 200]);
  });
});

describe("zoomIn and zoomOut", () => {
  it("move from the fit to the steps around it", () => {
    expect(zoomIn("fit", 84)).toBe(100);
    expect(zoomOut("fit", 84)).toBe(75);
  });

  it("stop at the fit when passing it", () => {
    expect(zoomIn(75, 84)).toBe(84);
    expect(zoomOut(100, 84)).toBe(84);
  });

  it("have nowhere to go past either end", () => {
    expect(zoomIn(200, 84)).toBeUndefined();
    expect(zoomOut(50, 84)).toBeUndefined();
    expect(zoomOut("fit", 50)).toBeUndefined();
  });
});
