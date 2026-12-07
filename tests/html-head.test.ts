import { describe, expect, it } from "vitest";

import { htmlHeadTags } from "#/shared/lib/html-head";

const OPTIONS = {
  title: "Resume Builder",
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
    expect(htmlHeadTags(OPTIONS, false).map(({ tag }) => tag)).toEqual([
      "script",
      "title",
    ]);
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
