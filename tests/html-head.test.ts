import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { htmlHeadTags, preloadedImages } from "#/shared/lib/html-head";

const OPTIONS = {
  title: "Resume Builder",
  description: "A CV builder.",
  siteUrl: "https://cv.example.com",
  socialImage: { path: "/og-image.png", width: 1200, height: 630 },
  script: "(() => {})()",
  preloadFont: "/fonts/Inter-Regular.ttf",
  preloadImages: {
    path: "/",
    darkClass: "dark",
    sources: [
      {
        file: "src/images/light.webp",
        media: "(min-width: 40rem)",
        dark: false,
      },
      { file: "src/images/dark.webp", media: "(min-width: 40rem)", dark: true },
    ],
  },
};

function asset(fileName: string, originalFileName: string) {
  return {
    type: "asset" as const,
    fileName,
    name: undefined,
    names: [],
    originalFileName,
    originalFileNames: [originalFileName],
    immutable: true,
    source: "",
  };
}

function runScript(code: string, pathname: string, theme: string): unknown[] {
  const appended: unknown[] = [];
  const document = {
    createElement: () => ({}),
    documentElement: {
      classList: { contains: (name: string) => name === theme },
    },
    head: { append: (node: unknown) => appended.push(node) },
  };
  runInNewContext(code, { location: { pathname }, document });
  return appended;
}

describe("htmlHeadTags", () => {
  it("puts the script first in the head, then the title", () => {
    const [script, title] = htmlHeadTags(OPTIONS, false);
    expect(script).toEqual({
      tag: "script",
      children: OPTIONS.script,
      injectTo: "head-prepend",
    });
    expect(title).toMatchObject({ tag: "title", children: OPTIONS.title });
  });

  it("leaves the font preload out of the dev server", () => {
    expect(htmlHeadTags(OPTIONS, false).some(({ tag }) => tag === "link")).toBe(
      false,
    );
  });

  it("describes the page for search results and link previews", () => {
    const content = (key: string) =>
      htmlHeadTags(OPTIONS, false).find(
        ({ attrs }) => attrs?.name === key || attrs?.property === key,
      )?.attrs?.content;
    expect(content("description")).toBe(OPTIONS.description);
    expect(content("og:title")).toBe(OPTIONS.title);
    expect(content("og:url")).toBe("https://cv.example.com/");
    expect(content("og:image")).toBe("https://cv.example.com/og-image.png");
    expect(content("og:image:width")).toBe("1200");
    expect(content("og:image:height")).toBe("630");
    expect(content("twitter:card")).toBe("summary_large_image");
    expect(content("twitter:image")).toBe(
      "https://cv.example.com/og-image.png",
    );
  });

  it("preloads the font in a build", () => {
    const preload = htmlHeadTags(OPTIONS, true).find(
      ({ attrs }) => attrs?.as === "font",
    );
    expect(preload?.attrs).toEqual({
      rel: "preload",
      href: OPTIONS.preloadFont,
      as: "font",
      type: "font/ttf",
      crossorigin: "anonymous",
    });
  });

  it("preloads only the picture of the current theme, on its own page", () => {
    const images = preloadedImages(
      OPTIONS.preloadImages.sources,
      {
        "assets/light-a1.webp": asset(
          "assets/light-a1.webp",
          "src/images/light.webp",
        ),
        "assets/dark-b2.webp": asset(
          "assets/dark-b2.webp",
          "src/images/dark.webp",
        ),
      },
      "/",
    );
    const script = htmlHeadTags(OPTIONS, true, images).at(-1)?.children;
    if (typeof script !== "string") {
      throw new TypeError("Expected an inline script");
    }
    const link = {
      rel: "preload",
      as: "image",
      media: "(min-width: 40rem)",
      fetchPriority: "high",
    };
    expect(runScript(script, "/", "")).toEqual([
      { ...link, href: "/assets/light-a1.webp" },
    ]);
    expect(runScript(script, "/", "dark")).toEqual([
      { ...link, href: "/assets/dark-b2.webp" },
    ]);
    expect(runScript(script, "/editor", "")).toEqual([]);
  });

  it("fails the build when a preloaded image is missing", () => {
    expect(() =>
      preloadedImages(OPTIONS.preloadImages.sources, {}, "/"),
    ).toThrow("src/images/light.webp");
  });
});
