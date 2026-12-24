import { ACCENT_OPTIONS, CUSTOM_ACCENT } from "#/features/design/constants";
import { HEX_COLOR_PATTERN } from "#/features/resume/constants";

const HASH = "#";

export function accentChoice(color: string): string {
  return (
    ACCENT_OPTIONS.find(({ value }) => value === color)?.value ?? CUSTOM_ACCENT
  );
}

export function parseHexColor(text: string): string | undefined {
  const trimmed = text.trim();
  const color = trimmed.startsWith(HASH) ? trimmed : HASH + trimmed;
  return HEX_COLOR_PATTERN.test(color) ? color.toLowerCase() : undefined;
}
