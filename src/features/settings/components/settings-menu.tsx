import { DESKTOP_QUERY } from "#/features/editor/constants";
import { SettingsDrawer } from "#/features/settings/components/settings-drawer";
import { SettingsPopover } from "#/features/settings/components/settings-popover";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function SettingsMenu({ compact }: { compact: boolean }) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  return desktop ? <SettingsPopover /> : <SettingsDrawer compact={compact} />;
}
