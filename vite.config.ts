import { paraglideVitePlugin } from "@inlang/paraglide-js";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vitest/config";

import { rawPdfWorker } from "#/shared/lib/raw-pdf-worker";

const VITEST_MODE = "test";

const config = defineConfig(({ mode }) => ({
  server: { port: 3000 },
  plugins: [
    rawPdfWorker(),
    devtools(),
    paraglideVitePlugin({ project: "./project.inlang" }),
    mode === VITEST_MODE
      ? []
      : nitro({ compressPublicAssets: { gzip: true, brotli: true } }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
  test: { passWithNoTests: true },
}));

export default config;
