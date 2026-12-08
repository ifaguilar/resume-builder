import { describe, expect, it } from "vitest";

import { htmlHeadTags } from "#/shared/lib/html-head";

const OPTIONS = {
  title: "Resume Builder",
  description: "A CV builder.",
  siteUrl: "https://cv.example.com",
  socialImage: { path: "/og-image.png", width: 1200, height: 630 },
  script: "(() => {})()",
  preloadFont: "/fonts/Inter-Regular.ttf",
};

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
      ({ tag }) => tag === "link",
    );
    expect(preload?.attrs).toEqual({
      rel: "preload",
      href: OPTIONS.preloadFont,
      as: "font",
      type: "font/ttf",
      crossorigin: "anonymous",
    });
  });
});
