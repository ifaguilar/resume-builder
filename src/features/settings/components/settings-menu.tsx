import { useRef, useState } from "react";
import type { ReactNode } from "react";

import { DESKTOP_QUERY } from "#/features/editor/constants";
import { CloseSettingsContext } from "#/features/settings/close-settings";
import { SettingsDrawer } from "#/features/settings/components/settings-drawer";
import { SettingsPopover } from "#/features/settings/components/settings-popover";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export type SettingsPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus: () => boolean;
  extra: ReactNode;
};

export function SettingsMenu({
  compact,
  extra,
}: {
  compact: boolean;
  extra: ReactNode;
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [open, setOpen] = useState(false);
  const leavingRef = useRef(false);

  function changeOpen(next: boolean) {
    leavingRef.current = false;
    setOpen(next);
  }

  function leave() {
    leavingRef.current = true;
    setOpen(false);
  }

  return (
    <CloseSettingsContext value={leave}>
      {desktop ? (
        <SettingsPopover
          open={open}
          onOpenChange={changeOpen}
          finalFocus={() => !leavingRef.current}
          extra={extra}
        />
      ) : (
        <SettingsDrawer
          open={open}
          onOpenChange={changeOpen}
          finalFocus={() => !leavingRef.current}
          extra={extra}
          compact={compact}
        />
      )}
    </CloseSettingsContext>
  );
}
