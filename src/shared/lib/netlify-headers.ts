import { createHash } from "node:crypto";

import type { Plugin } from "vite";

const HTML_FILE = "index.html";
const HEADERS_FILE = "_headers";
const ALL_PATHS = "/*";
const ASSET_PATHS = "/assets/*";
const ASSET_CACHE = "public, max-age=31536000, immutable";
const INLINE_SCRIPT = /<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g;

export function inlineScripts(html: string): string[] {
  return [...html.matchAll(INLINE_SCRIPT)].map(([, code = ""]) => code);
}

export function scriptHash(code: string): string {
  return `'sha256-${createHash("sha256").update(code).digest("base64")}'`;
}

export function contentSecurityPolicy(hashes: readonly string[]): string {
  return [
    "default-src 'self'",
    ["script-src 'self'", ...hashes, "'wasm-unsafe-eval'"].join(" "),
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self' data:",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

function rule(path: string, headers: Record<string, string>): string {
  const lines = Object.entries(headers).map(
    ([name, value]) => `  ${name}: ${value}`,
  );
  return [path, ...lines].join("\n");
}

export function headersFile(hashes: readonly string[]): string {
  const rules = [
    rule(ALL_PATHS, {
      "Content-Security-Policy": contentSecurityPolicy(hashes),
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    }),
    rule(ASSET_PATHS, { "Cache-Control": ASSET_CACHE }),
  ];
  return `${rules.join("\n\n")}\n`;
}

export function netlifyHeaders(): Plugin {
  return {
    name: "netlify-headers",
    apply: "build",
    enforce: "post",
    generateBundle(_options, bundle) {
      const html = bundle[HTML_FILE];
      if (html?.type !== "asset") {
        throw new Error(`No ${HTML_FILE} in the bundle`);
      }
      const source =
        typeof html.source === "string"
          ? html.source
          : new TextDecoder().decode(html.source);
      this.emitFile({
        type: "asset",
        fileName: HEADERS_FILE,
        source: headersFile(inlineScripts(source).map(scriptHash)),
      });
    },
  };
}
