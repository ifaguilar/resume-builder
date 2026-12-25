import { describe, expect, it } from "vitest";

import {
  findLink,
  findNetwork,
  findUsername,
} from "#/features/fact-check/find-link";
import { readSource } from "#/features/fact-check/source-text";
import { pdfOf, sourceOf } from "#tests/source-of";

const PROFILE = "https://linkedin.example.com/in/priya-holloway";

describe("findLink", () => {
  it.each([
    [PROFILE, "linkedin.example.com/in/priya-holloway", undefined],
    [PROFILE, "www.linkedin.example.com/in/priya-holloway/", undefined],
    ["priya@example.com", "Email: Priya@example.com", undefined],
    ["https://priya.example.com", "Web:priya.example.com", undefined],
    [PROFILE, "linkedin.example.com/in/priya-hollow", "missing"],
    ["priya@example.org", "priya@example.com", "missing"],
    ["https://github.example.com", "github.example.com/priya", "shortened"],
  ])("looks for %s in %s", (value, line, reason) => {
    expect(findLink(sourceOf(line), value).reason).toBe(reason);
  });

  it("finds a link broken over two lines, with or without a hyphen", () => {
    expect(
      findLink(sourceOf("linkedin.exam-", "ple.com/in/priya-holloway"), PROFILE)
        .reason,
    ).toBeUndefined();
    expect(
      findLink(sourceOf("linkedin.example.com/in/priya-", "holloway"), PROFILE)
        .reason,
    ).toBeUndefined();
  });

  it("finds the address behind a clickable word", () => {
    const source = readSource({ ...pdfOf("LinkedIn"), links: [PROFILE] });
    expect(findLink(source, PROFILE)).toEqual({ matches: [] });
  });
});

describe("findUsername and findNetwork", () => {
  const source = sourceOf("linkedin.example.com/in/priya-holloway");

  it("finds them inside a link", () => {
    expect(findUsername(source, "@priya-holloway").reason).toBeUndefined();
    expect(findNetwork(source, "LinkedIn").reason).toBeUndefined();
  });

  it("finds a username written on its own", () => {
    expect(findUsername(sourceOf("GitHub: @priya"), "priya").reason).toBe(
      undefined,
    );
  });

  it("flags others", () => {
    expect(findUsername(source, "priya").reason).toBe("shortened");
    expect(findUsername(source, "holloway").reason).toBe("shortened");
    expect(findUsername(source, "marta").reason).toBe("missing");
    expect(findNetwork(source, "GitHub").reason).toBe("missing");
  });
});
