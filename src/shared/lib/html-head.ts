import type { HtmlTagDescriptor, Plugin } from "vite";

type HtmlHeadOptions = {
  title: string;
  script: string;
  preloadFont: string;
};

export function htmlHeadTags(
  { title, script, preloadFont }: HtmlHeadOptions,
  isBuild: boolean,
): HtmlTagDescriptor[] {
  const tags: HtmlTagDescriptor[] = [
    { tag: "script", children: script, injectTo: "head-prepend" },
    { tag: "title", children: title, injectTo: "head" },
  ];
  if (isBuild) {
    tags.push({
      tag: "link",
      attrs: {
        rel: "preload",
        href: preloadFont,
        as: "font",
        type: "font/ttf",
        crossorigin: "anonymous",
      },
      injectTo: "head",
    });
  }
  return tags;
}

export function htmlHead(options: HtmlHeadOptions): Plugin {
  let isBuild = false;
  return {
    name: "html-head",
    configResolved(config) {
      isBuild = config.command === "build";
    },
    transformIndexHtml() {
      return htmlHeadTags(options, isBuild);
    },
  };
}
