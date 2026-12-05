const APPLE_PLATFORM = /Mac|iPhone|iPad|iPod/;
const APPLE_MOD = "⌘";
const OTHER_MOD = "Ctrl+";

export function shortcutLabel(key: string): string {
  const apple =
    typeof navigator !== "undefined" && APPLE_PLATFORM.test(navigator.platform);
  return `${apple ? APPLE_MOD : OTHER_MOD}${key}`;
}
