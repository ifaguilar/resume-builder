import { useState } from "react";
import type { ReactNode } from "react";

import { CloseSettingsContext } from "#/pages/editor/close-settings";
import { SettingsDrawer } from "#/pages/editor/components/settings-drawer";
import { SettingsPopover } from "#/pages/editor/components/settings-popover";
import { DESKTOP_QUERY } from "#/pages/editor/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function SettingsMenu({
  compact,
  extra,
}: {
  compact: boolean;
  extra: ReactNode;
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [open, setOpen] = useState(false);

  return (
    <CloseSettingsContext value={() => setOpen(false)}>
      {desktop ? (
        <SettingsPopover open={open} onOpenChange={setOpen} extra={extra} />
      ) : (
        <SettingsDrawer
          open={open}
          onOpenChange={setOpen}
          extra={extra}
          compact={compact}
        />
      )}
    </CloseSettingsContext>
  );
}
