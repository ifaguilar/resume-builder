import type { HtmlTagDescriptor, Plugin } from "vite";

type HtmlHeadOptions = {
  title: string;
  description: string;
  script: string;
  preloadFont: string;
  siteUrl: string;
  socialImage: { path: string; width: number; height: number };
};

function meta(
  key: "name" | "property",
  value: string,
  content: string,
): HtmlTagDescriptor {
  return { tag: "meta", attrs: { [key]: value, content }, injectTo: "head" };
}

export function htmlHeadTags(
  {
    title,
    description,
    script,
    preloadFont,
    siteUrl,
    socialImage,
  }: HtmlHeadOptions,
  isBuild: boolean,
): HtmlTagDescriptor[] {
  const pageUrl = `${siteUrl}/`;
  const imageUrl = `${siteUrl}${socialImage.path}`;
  const tags: HtmlTagDescriptor[] = [
    { tag: "script", children: script, injectTo: "head-prepend" },
    { tag: "title", children: title, injectTo: "head" },
    meta("name", "description", description),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", title),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:url", pageUrl),
    meta("property", "og:image", imageUrl),
    meta("property", "og:image:width", String(socialImage.width)),
    meta("property", "og:image:height", String(socialImage.height)),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", imageUrl),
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
