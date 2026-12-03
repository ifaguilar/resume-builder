import { defineConfig } from "@inlang/paraglide-js";

export default defineConfig({
  outdir: "./src/paraglide",
  outputStructure: "message-modules",
  emitTsDeclarations: true,
  strategy: ["localStorage", "preferredLanguage", "baseLocale"],
  localStorageKey: "ui-language",
});
