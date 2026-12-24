import { describe, expect, it } from "vitest";

import { describedBy } from "#/features/resume-form/fields/field-messages";

const WARNING = { message: "Check this" };

describe("describedBy", () => {
  it("names the tip and the warnings that are shown, tip first", () => {
    expect(
      describedBy("f", { description: "A tip", warnings: [WARNING] }),
    ).toBe("f-description f-warnings");
  });

  it("names only the one that is shown", () => {
    expect(describedBy("f", { description: "A tip", warnings: [] })).toBe(
      "f-description",
    );
    expect(describedBy("f", { warnings: [WARNING] })).toBe("f-warnings");
  });

  it("is missing when the field shows neither", () => {
    expect(describedBy("f", { warnings: [] })).toBeUndefined();
    expect(describedBy("f", { description: "", warnings: [] })).toBeUndefined();
  });
});
