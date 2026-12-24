import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { AI_PROVIDERS } from "#/features/ai/providers/providers";

const CONNECT_SOURCES = /connect-src ([^;]+);/;

describe("the content security policy", () => {
  it("lets the page call its own site and the AI providers, nothing else", () => {
    const sources = CONNECT_SOURCES.exec(
      readFileSync("netlify.toml", "utf8"),
    )?.[1];
    expect(sources?.split(" ")).toEqual([
      "'self'",
      "data:",
      ...AI_PROVIDERS.map(({ baseUrl }) => new URL(baseUrl).origin),
    ]);
  });
});
