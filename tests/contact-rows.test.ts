import { describe, expect, it } from "vitest";

import { CONTACT_ROW_SLACK_PT } from "#/features/templates/constants";
import { contactRows } from "#/features/templates/contact-rows";

const LAYOUT = { separatorWidth: 2, gap: 4, lineWidth: 100 };
const JOINER = LAYOUT.gap + LAYOUT.separatorWidth + LAYOUT.gap;

describe("contactRows", () => {
  it("keeps everything on one row when it fits", () => {
    expect(contactRows(["a", "b", "c"], [20, 20, 20], LAYOUT)).toEqual([
      ["a", "b", "c"],
    ]);
  });

  it("breaks before the item that would overflow the line", () => {
    expect(contactRows(["a", "b", "c"], [40, 40, 40], LAYOUT)).toEqual([
      ["a", "b"],
      ["c"],
    ]);
  });

  it("breaks when a row would end inside the safety margin", () => {
    const second = LAYOUT.lineWidth - 40 - JOINER - CONTACT_ROW_SLACK_PT / 2;
    expect(contactRows(["a", "b"], [40, second], LAYOUT)).toEqual([
      ["a"],
      ["b"],
    ]);
  });

  it("fills a row up to the safety margin", () => {
    const second = LAYOUT.lineWidth - 40 - JOINER - CONTACT_ROW_SLACK_PT;
    expect(contactRows(["a", "b"], [40, second], LAYOUT)).toEqual([["a", "b"]]);
  });

  it("gives an item longer than the line a row of its own", () => {
    expect(contactRows(["a", "long", "b"], [20, 150, 20], LAYOUT)).toEqual([
      ["a"],
      ["long"],
      ["b"],
    ]);
  });

  it("keeps the last row even when it holds one item", () => {
    expect(contactRows(["a", "b", "c"], [45, 45, 10], LAYOUT)).toEqual([
      ["a"],
      ["b", "c"],
    ]);
  });

  it("returns no rows for no items", () => {
    expect(contactRows([], [], LAYOUT)).toEqual([]);
  });
});
