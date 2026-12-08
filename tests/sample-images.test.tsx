import { existsSync, readFileSync } from "node:fs";

import { beforeAll, describe, expect, it } from "vitest";

import {
  CV_IMAGE_WIDTHS,
  EDITOR_IMAGES,
  SAMPLE_VARIANTS,
  pdfFingerprint,
  registerSampleFonts,
  renderSampleVariant,
} from "#/features/sample/sample-variants";

const IMAGES_DIR = new URL("../src/features/landing/images/", import.meta.url);
const FINGERPRINTS = new URL("fingerprints.json", IMAGES_DIR);
const SLOW_RENDER_MS = 30_000;

function storedFingerprints(): Record<string, unknown> {
  return existsSync(FINGERPRINTS)
    ? JSON.parse(readFileSync(FINGERPRINTS, "utf8"))
    : {};
}

function datedPdf(date: string, id: string): Uint8Array {
  return new TextEncoder().encode(
    `%PDF 28 0 obj\n(D:${date}Z)\nendobj\ntrailer /ID [<${id}> <${id}>]`,
  );
}

beforeAll(async () => {
  await registerSampleFonts(new URL("../public", import.meta.url));
});

describe("landing page images (run pnpm sample:image if these fail)", () => {
  it.each(SAMPLE_VARIANTS)(
    "$name matches the sample CV as it renders now",
    async (variant) => {
      const pdf = await renderSampleVariant(variant);
      expect(storedFingerprints()[variant.name]).toBe(pdfFingerprint(pdf));
    },
    SLOW_RENDER_MS,
  );

  it("are all written", () => {
    const names = [
      ...SAMPLE_VARIANTS.flatMap(({ name }) =>
        CV_IMAGE_WIDTHS.map((width) => `${name}-${width}`),
      ),
      ...EDITOR_IMAGES,
    ];
    expect(
      names.filter((name) => !existsSync(new URL(`${name}.webp`, IMAGES_DIR))),
    ).toEqual([]);
  });

  it("ignore the creation date and file ID", () => {
    expect(pdfFingerprint(datedPdf("20261208015600", "bb37008f"))).toBe(
      pdfFingerprint(datedPdf("20271231235959", "809f66d0")),
    );
  });
});
