import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { colorSchemeScript } from "#/features/color-scheme/color-scheme-script";
import { HERO_CV_NAME, HERO_IMAGE_SIZES } from "#/features/landing/constants";
import { CV_IMAGE_WIDTHS } from "#/features/sample/constants";
import { FONT_REGULAR_URL } from "#/features/templates/fonts/constants";
import {
  APP_DESCRIPTION,
  APP_NAME,
  SITE_URL,
  SOCIAL_IMAGE,
} from "#/shared/constants";
import { htmlHead } from "#/shared/lib/html-head";
import { rawPdfWorker } from "#/shared/lib/raw-pdf-worker";

const PDF_WORKER_MODULES = /\/src\/features\/templates\//;
const HERO_IMAGE_SOURCES = CV_IMAGE_WIDTHS.map((width) => ({
  file: `src/features/sample/images/${HERO_CV_NAME}-${width}.webp`,
  width,
}));

const config = defineConfig({
  server: { port: 3000 },
  worker: { format: "es" },
  optimizeDeps: { include: ["@react-pdf/renderer", "@react-pdf/tailwind"] },
  plugins: [
    rawPdfWorker(),
    devtools(),
    paraglideVitePlugin({ project: "./project.inlang" }),
    htmlHead({
      title: APP_NAME,
      description: APP_DESCRIPTION,
      siteUrl: SITE_URL,
      socialImage: SOCIAL_IMAGE,
      script: colorSchemeScript,
      preloadFont: FONT_REGULAR_URL,
      preloadImage: {
        path: "/",
        sources: HERO_IMAGE_SOURCES,
        sizes: HERO_IMAGE_SIZES,
      },
    }),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact({ exclude: [/\/node_modules\//, PDF_WORKER_MODULES] }),
  ],
  test: { passWithNoTests: true },
});

export default config;
