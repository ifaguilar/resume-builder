import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { GEMINI_ORIGIN } from "#/features/ai/constants";

const CONNECT_SOURCES = /connect-src ([^;]+);/;

describe("the content security policy", () => {
  it("lets the page call its own site and Gemini, nothing else", () => {
    const sources = CONNECT_SOURCES.exec(
      readFileSync("netlify.toml", "utf8"),
    )?.[1];
    expect(sources?.split(" ")).toEqual(["'self'", "data:", GEMINI_ORIGIN]);
  });
});
