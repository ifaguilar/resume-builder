import type { ReactNode } from "react";

import { SaveStatusIndicator } from "#/features/editor/components/save-status";
import { WIDE_BAR_QUERY } from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { SettingsMenu } from "#/features/settings/components/settings-menu";
import { BrandLockup } from "#/shared/components/brand-lockup";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";
import type { ValueStore } from "#/shared/lib/value-store";

export function AppHeader({
  saveStatus,
  fileMenu,
}: {
  saveStatus: ValueStore<SaveStatus>;
  fileMenu: ReactNode;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);

  return (
    <div className="@container/header shrink-0 border-b">
      <header className="flex h-14 items-center justify-between gap-2 px-3 sm:gap-4 @lg/header:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
          {compact ? (
            <>
              <img src={LOGOMARK_URL} alt="" className="size-8 shrink-0" />
              <h1 className="sr-only">{APP_NAME}</h1>
            </>
          ) : (
            <h1 className="shrink-0">
              <BrandLockup />
            </h1>
          )}
          <SaveStatusIndicator store={saveStatus} compact={compact} />
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {fileMenu}
          <SettingsMenu compact={compact} />
        </div>
      </header>
    </div>
  );
}
