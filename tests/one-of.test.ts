import { describe, expect, it } from "vitest";

import { oneOf } from "#/shared/lib/one-of";

const VIEWS = ["edit", "customize", "preview"] as const;

describe("oneOf", () => {
  it("keeps a value from the list", () => {
    expect(oneOf(VIEWS, "preview", "edit")).toBe("preview");
  });

  it("falls back for anything else", () => {
    expect(oneOf(VIEWS, "nope", "edit")).toBe("edit");
    expect(oneOf(VIEWS, undefined, "edit")).toBe("edit");
    expect(oneOf(VIEWS, ["preview"], "edit")).toBe("edit");
  });
});
