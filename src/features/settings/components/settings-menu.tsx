import type { ReactNode } from "react";

import { DESKTOP_QUERY } from "#/features/editor/constants";
import { SettingsDrawer } from "#/features/settings/components/settings-drawer";
import { SettingsPopover } from "#/features/settings/components/settings-popover";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function SettingsMenu({
  compact,
  extra,
}: {
  compact: boolean;
  extra: ReactNode;
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  return desktop ? (
    <SettingsPopover extra={extra} />
  ) : (
    <SettingsDrawer compact={compact} extra={extra} />
  );
}
