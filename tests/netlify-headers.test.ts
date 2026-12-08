import { describe, expect, it } from "vitest";

import { htmlHeadTags } from "#/shared/lib/html-head";
import {
  contentSecurityPolicy,
  headersFile,
  inlineScripts,
  scriptHash,
} from "#/shared/lib/netlify-headers";

const OPTIONS = {
  title: "Resume Builder",
  description: "A CV builder.",
  siteUrl: "https://cv.example.com",
  socialImage: { path: "/og-image.png", width: 1200, height: 630 },
  script: '(() => {\n  document.documentElement.dataset.x = "1";\n})()',
  preloadFont: "/fonts/Inter-Regular.ttf",
  preloadImage: {
    path: "/",
    sources: [{ file: "src/images/cv-640.webp", width: 640 }],
    sizes: "100vw",
  },
};

const IMAGE = {
  href: "/assets/cv-640-abc.webp",
  srcSet: "/assets/cv-640-abc.webp 640w",
};

function headScripts(): string[] {
  return htmlHeadTags(OPTIONS, true, IMAGE).flatMap(({ tag, children }) =>
    tag === "script" && typeof children === "string" ? [children] : [],
  );
}

function builtHtml(): string {
  return [
    "<!doctype html><html><head>",
    ...headScripts().map((code) => `<script>${code}</script>`),
    '<script type="module" crossorigin src="/assets/index-abc.js"></script>',
    "</head><body></body></html>",
  ].join("\n");
}

describe("inlineScripts", () => {
  it("returns inline script bodies and skips scripts with a src", () => {
    expect(headScripts()).toHaveLength(2);
    expect(inlineScripts(builtHtml())).toEqual(headScripts());
  });
});

describe("scriptHash", () => {
  it("is the base64 SHA-256 in CSP source form", () => {
    expect(scriptHash("abc")).toBe(
      "'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0='",
    );
  });
});

describe("headersFile", () => {
  it("allows every inline script the head emits, and nothing else inline", () => {
    const hashes = inlineScripts(builtHtml()).map(scriptHash);
    const policy = contentSecurityPolicy(hashes);
    const scriptSrc = policy
      .split("; ")
      .find((directive) => directive.startsWith("script-src "));
    expect(scriptSrc).toBe(
      `script-src 'self' ${hashes.join(" ")} 'wasm-unsafe-eval'`,
    );
    expect(policy).not.toContain("unsafe-inline");
  });

  it("sends the policy on every path and caches hashed assets for a year", () => {
    expect(headersFile(["'sha256-x'"])).toBe(
      [
        "/*",
        `  Content-Security-Policy: ${contentSecurityPolicy(["'sha256-x'"])}`,
        "  X-Content-Type-Options: nosniff",
        "  Referrer-Policy: no-referrer",
        "",
        "/assets/*",
        "  Cache-Control: public, max-age=31536000, immutable",
        "",
      ].join("\n"),
    );
  });
});
