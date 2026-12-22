import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

import { htmlHeadTags, preloadedImage } from "#/shared/lib/html-head";

const OPTIONS = {
  title: "Resume Builder",
  description: "A CV builder.",
  siteUrl: "https://cv.example.com",
  socialImage: { path: "/og-image.png", width: 1200, height: 630 },
  script: "(() => {})()",
  preloadFont: "/fonts/Inter-Regular.ttf",
  preloadImage: {
    path: "/",
    sources: [
      { file: "src/images/cv-640.webp", width: 640 },
      { file: "src/images/cv-1224.webp", width: 1224 },
    ],
    sizes: "(min-width: 1024px) 520px, 100vw",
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

function runScript(code: string, pathname: string): unknown[] {
  const appended: unknown[] = [];
  const document = {
    createElement: () => ({}),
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

  it("preloads the hero image from its hashed build files on its own page", () => {
    const image = preloadedImage(
      OPTIONS.preloadImage.sources,
      {
        "assets/cv-640-a1.webp": asset(
          "assets/cv-640-a1.webp",
          "src/images/cv-640.webp",
        ),
        "assets/cv-1224-b2.webp": asset(
          "assets/cv-1224-b2.webp",
          "src/images/cv-1224.webp",
        ),
      },
      "/",
    );
    const script = htmlHeadTags(OPTIONS, true, image).at(-1)?.children;
    if (typeof script !== "string") {
      throw new TypeError("Expected an inline script");
    }
    const code = script;
    expect(runScript(code, "/")).toEqual([
      {
        rel: "preload",
        as: "image",
        href: "/assets/cv-1224-b2.webp",
        imageSrcset:
          "/assets/cv-640-a1.webp 640w, /assets/cv-1224-b2.webp 1224w",
        imageSizes: OPTIONS.preloadImage.sizes,
        fetchPriority: "high",
      },
    ]);
    expect(runScript(code, "/editor")).toEqual([]);
  });

  it("fails the build when a preloaded image is missing", () => {
    expect(() => preloadedImage(OPTIONS.preloadImage.sources, {}, "/")).toThrow(
      "src/images/cv-640.webp",
    );
  });
});
