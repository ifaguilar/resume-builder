import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { WIDE_BAR_QUERY } from "#/features/editor/constants";
import { SettingsMenu } from "#/features/settings/components/settings-menu";
import { BrandLockup } from "#/shared/components/brand-lockup";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function AppHeader({
  newFile,
  fileMenu,
  extraSettings,
}: {
  newFile: ReactNode;
  fileMenu: ReactNode;
  extraSettings: ReactNode;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);

  return (
    <div className="@container/header shrink-0 border-b">
      <header className="relative flex h-14 items-center justify-between gap-2 px-3 sm:gap-4 @lg/header:px-6">
        <h1 className="shrink-0">
          <Link
            to="/"
            className="flex rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {compact ? (
              <img src={LOGOMARK_URL} alt={APP_NAME} className="size-8" />
            ) : (
              <BrandLockup />
            )}
          </Link>
        </h1>
        <div className="absolute left-1/2 flex w-full max-w-2/5 -translate-x-1/2 justify-center @xl/header:max-w-1/3 @5xl/header:max-w-1/2">
          {fileMenu}
        </div>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {newFile}
          <SettingsMenu compact={compact} extra={extraSettings} />
        </div>
      </header>
    </div>
  );
}
