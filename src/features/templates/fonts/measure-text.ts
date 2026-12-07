import { Font } from "@react-pdf/renderer";

import {
  MEASURE_FONT,
  MEASURE_FONT_FEATURES,
} from "#/features/templates/fonts/constants";

export function loadMeasureFont(): Promise<void> {
  return Font.load(MEASURE_FONT);
}

export function measureText(
  text: string,
  fontSize: number,
): number | undefined {
  if (!Font.getRegisteredFontFamilies().includes(MEASURE_FONT.fontFamily)) {
    return undefined;
  }
  const font = Font.getFont(MEASURE_FONT).data;
  if (!font) {
    return undefined;
  }
  const run = font.layout(text, MEASURE_FONT_FEATURES);
  return (run.advanceWidth * fontSize) / font.unitsPerEm;
}
