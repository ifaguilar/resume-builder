import { describe, expect, it } from "vitest";

import { mostVisiblePage } from "#/features/pdf-preview/visible-page";

describe("mostVisiblePage", () => {
  it("picks the page with the most visible height", () => {
    expect(mostVisiblePage([120, 480], 0)).toBe(1);
    expect(mostVisiblePage([600, 200], 1)).toBe(0);
  });

  it("keeps the earlier page on a tie", () => {
    expect(mostVisiblePage([300, 300], 1)).toBe(0);
  });

  it("keeps the current page when none is in view", () => {
    expect(mostVisiblePage([0, 0], 1)).toBe(1);
    expect(mostVisiblePage([], 0)).toBe(0);
  });
});
