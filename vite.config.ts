import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { colorSchemeScript } from "#/features/color-scheme/color-scheme-script";
import { DARK_CLASS } from "#/features/color-scheme/constants";
import { FONT_REGULAR_URL } from "#/features/templates/fonts/constants";
import { WIDE_QUERY } from "#/pages/landing/constants";
import {
  APP_DESCRIPTION,
  APP_NAME,
  SITE_URL,
  SOCIAL_IMAGE,
} from "#/shared/constants";
import { htmlHead } from "#/shared/lib/html-head";

const PDF_WORKER_MODULES = /\/src\/features\/templates\//;
const LANDING_IMAGES_DIR = "src/pages/landing/images";
const EDITOR_IMAGE_SOURCES = ["light", "dark"].flatMap((scheme) => [
  {
    file: `${LANDING_IMAGES_DIR}/editor-${scheme}.webp`,
    media: WIDE_QUERY,
    dark: scheme === "dark",
  },
  {
    file: `${LANDING_IMAGES_DIR}/editor-phone-${scheme}.webp`,
    media: `not all and ${WIDE_QUERY}`,
    dark: scheme === "dark",
  },
]);

const config = defineConfig({
  server: { port: 3000 },
  worker: { format: "es" },
  optimizeDeps: { include: ["@react-pdf/renderer", "@react-pdf/tailwind"] },
  plugins: [
    devtools(),
    paraglideVitePlugin({ project: "./project.inlang" }),
    htmlHead({
      title: APP_NAME,
      description: APP_DESCRIPTION,
      siteUrl: SITE_URL,
      socialImage: SOCIAL_IMAGE,
      script: colorSchemeScript,
      preloadFont: FONT_REGULAR_URL,
      preloadImages: {
        path: "/",
        darkClass: DARK_CLASS,
        sources: EDITOR_IMAGE_SOURCES,
      },
    }),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact({ exclude: [/\/node_modules\//, PDF_WORKER_MODULES] }),
  ],
  test: { passWithNoTests: true },
});

export default config;
