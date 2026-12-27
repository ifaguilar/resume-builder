import type { HtmlTagDescriptor, Plugin, Rolldown } from "vite";

type PreloadSource = { file: string; media: string; dark: boolean };

type HtmlHeadOptions = {
  title: string;
  description: string;
  script: string;
  preloadFont: string;
  siteUrl: string;
  socialImage: { path: string; width: number; height: number };
  preloadImages: {
    path: string;
    darkClass: string;
    sources: readonly PreloadSource[];
  };
};

export type PreloadedImage = { href: string; media: string; dark: boolean };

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
    preloadImages,
  }: HtmlHeadOptions,
  isBuild: boolean,
  images: readonly PreloadedImage[] = [],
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
  if (images.length > 0) {
    const { path, darkClass } = preloadImages;
    const links = images.map(({ href, media, dark }) => ({
      dark,
      link: { rel: "preload", as: "image", href, media, fetchPriority: "high" },
    }));
    tags.push({
      tag: "script",
      children: `if (location.pathname === ${JSON.stringify(path)}) for (const { dark, link } of ${JSON.stringify(links)}) if (dark === document.documentElement.classList.contains(${JSON.stringify(darkClass)})) document.head.append(Object.assign(document.createElement("link"), link));`,
      injectTo: "head",
    });
  }
  return tags;
}

export function preloadedImages(
  sources: readonly PreloadSource[],
  bundle: Rolldown.OutputBundle,
  base: string,
): PreloadedImage[] {
  const assets = Object.values(bundle).filter(
    (output) => output.type === "asset",
  );
  return sources.map(({ file, media, dark }) => {
    const asset = assets.find(({ originalFileNames }) =>
      originalFileNames.includes(file),
    );
    if (!asset) {
      throw new Error(`No built asset for ${file}`);
    }
    return { href: `${base}${asset.fileName}`, media, dark };
  });
}

export function htmlHead(options: HtmlHeadOptions): Plugin {
  let isBuild = false;
  let base = "/";
  return {
    name: "html-head",
    configResolved(config) {
      isBuild = config.command === "build";
      base = config.base;
    },
    transformIndexHtml(_html, { bundle }) {
      const images = bundle
        ? preloadedImages(options.preloadImages.sources, bundle, base)
        : [];
      return htmlHeadTags(options, isBuild, images);
    },
  };
}
