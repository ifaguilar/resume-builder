import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { ColorScheme } from "#/features/color-scheme/constants";
import { m } from "#/paraglide/messages.js";

export const SCHEME_OPTIONS = {
  light: { label: m.color_scheme_light, Icon: SunIcon },
  dark: { label: m.color_scheme_dark, Icon: MoonIcon },
  system: { label: m.color_scheme_system, Icon: MonitorIcon },
} satisfies Record<ColorScheme, { label: () => string; Icon: LucideIcon }>;
