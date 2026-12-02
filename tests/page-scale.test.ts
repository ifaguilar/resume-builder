import { describe, expect, it } from "vitest";

import { CSS_PX_PER_PT } from "#/features/pdf-preview/constants";
import { pageScale } from "#/features/pdf-preview/page-scale";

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
