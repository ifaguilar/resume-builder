import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

import { colorSchemeScript } from "#/features/color-scheme/color-scheme-script";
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

const config = defineConfig({
  server: { port: 3000 },
  worker: { format: "es" },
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
    }),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    viteReact({ exclude: [/\/node_modules\//, PDF_WORKER_MODULES] }),
  ],
  test: { passWithNoTests: true },
});

export default config;
