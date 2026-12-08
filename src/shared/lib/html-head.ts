import type { HtmlTagDescriptor, Plugin, Rolldown } from "vite";

type ImageSource = { file: string; width: number };

type HtmlHeadOptions = {
  title: string;
  description: string;
  script: string;
  preloadFont: string;
  siteUrl: string;
  socialImage: { path: string; width: number; height: number };
  preloadImage: {
    path: string;
    sources: readonly ImageSource[];
    sizes: string;
  };
};

export type PreloadedImage = { href: string; srcSet: string };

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
    preloadImage,
  }: HtmlHeadOptions,
  isBuild: boolean,
  image?: PreloadedImage,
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
  if (image) {
    const link = {
      rel: "preload",
      as: "image",
      href: image.href,
      imageSrcset: image.srcSet,
      imageSizes: preloadImage.sizes,
      fetchPriority: "high",
    };
    tags.push({
      tag: "script",
      children: `if (location.pathname === ${JSON.stringify(preloadImage.path)}) document.head.append(Object.assign(document.createElement("link"), ${JSON.stringify(link)}));`,
      injectTo: "head",
    });
  }
  return tags;
}

export function preloadedImage(
  sources: readonly ImageSource[],
  bundle: Rolldown.OutputBundle,
  base: string,
): PreloadedImage {
  const assets = Object.values(bundle).filter(
    (output) => output.type === "asset",
  );
  const urls = sources.map(({ file, width }) => {
    const asset = assets.find(({ originalFileNames }) =>
      originalFileNames.includes(file),
    );
    if (!asset) {
      throw new Error(`No built asset for ${file}`);
    }
    return { url: `${base}${asset.fileName}`, width };
  });
  const largest = urls.reduce((a, b) => (b.width > a.width ? b : a));
  return {
    href: largest.url,
    srcSet: urls.map(({ url, width }) => `${url} ${width}w`).join(", "),
  };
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
      const image = bundle
        ? preloadedImage(options.preloadImage.sources, bundle, base)
        : undefined;
      return htmlHeadTags(options, isBuild, image);
    },
  };
}
