import { describe, expect, it } from "vitest";

import { HEX_COLOR_PATTERN } from "#/features/resume/constants";
import { DEFAULT_TEMPLATE_TW } from "#/features/templates/design-tokens";

describe("template colors", () => {
  it.each(["text-foreground", "text-muted", "text-accent"])(
    "%s is a hex color react-pdf can draw",
    (className) => {
      expect(String(DEFAULT_TEMPLATE_TW(className).color)).toMatch(
        HEX_COLOR_PATTERN,
      );
    },
  );
});
