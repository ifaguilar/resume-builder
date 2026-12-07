import { describe, expect, it } from "vitest";

import { linkHref } from "#/features/resume-form/fields/rich-text/link-href";

describe("linkHref", () => {
  it("keeps a full web address", () => {
    expect(linkHref("https://example.com/work")).toBe(
      "https://example.com/work",
    );
  });

  it("adds https to a bare domain", () => {
    expect(linkHref("  example.com/work ")).toBe("https://example.com/work");
  });

  it("turns an email address into a mailto link", () => {
    expect(linkHref("ada@example.com")).toBe("mailto:ada@example.com");
  });

  it("keeps a mailto link", () => {
    expect(linkHref("mailto:ada@example.com")).toBe("mailto:ada@example.com");
  });

  it("refuses other schemes", () => {
    expect(linkHref("javascript:alert(1)")).toBeUndefined();
    expect(linkHref("ftp://example.com")).toBeUndefined();
  });

  it("refuses an empty address", () => {
    expect(linkHref("   ")).toBeUndefined();
  });
});
