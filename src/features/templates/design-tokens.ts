import { createTw } from "@react-pdf/tailwind";

import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_FONT_SIZE,
} from "#/features/resume/constants";
import type { FontSize } from "#/features/resume/settings-schema";
import {
  BODY_SIZE_PT,
  PAGE_PT_PER_REM,
  TEXT_XS_REM,
} from "#/features/templates/constants";
import { FONT_FAMILY } from "#/features/templates/fonts/constants";

const palette = createTw({});
const colorOf = (className: string) => String(palette(className).color);

const BASE_COLORS = {
  foreground: colorOf("text-neutral-950"),
  muted: colorOf("text-neutral-600"),
};

export type TemplateTw = ReturnType<typeof createTw>;

export function createTemplateTw(
  accentColor: string,
  fontSize: FontSize,
): TemplateTw {
  return createTw(
    {
      fontFamily: { sans: [FONT_FAMILY] },
      colors: { ...BASE_COLORS, accent: accentColor },
    },
    { ptPerRem: BODY_SIZE_PT[fontSize] / TEXT_XS_REM },
  );
}

export const DEFAULT_TEMPLATE_TW = createTemplateTw(
  DEFAULT_ACCENT_COLOR,
  DEFAULT_FONT_SIZE,
);
export const pageTw = createTw({}, { ptPerRem: PAGE_PT_PER_REM });

export const BODY_LEADING = "leading-snug";
export const HEADING_LEADING = "leading-tight";
