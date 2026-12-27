import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { SettingsMenu } from "#/pages/editor/components/settings-menu";
import { WIDE_BAR_QUERY } from "#/pages/editor/constants";
import { BrandLockup } from "#/shared/components/brand-lockup";
import { APP_NAME, LOGOMARK_URL } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function AppHeader({
  newFile,
  fileMenu,
  extraSettings,
  download,
}: {
  newFile: ReactNode;
  fileMenu: ReactNode;
  extraSettings: ReactNode;
  download: ReactNode;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);

  return (
    <div className="@container/header shrink-0 border-b">
      <header className="flex h-14 items-center justify-between gap-2 px-3 sm:gap-4 @lg/header:px-6 @4xl/header:grid @4xl/header:grid-cols-[1fr_minmax(0,auto)_1fr]">
        <h1 className="shrink-0 whitespace-nowrap">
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
        <div className="flex min-w-0 flex-1">{fileMenu}</div>
        <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
          {newFile}
          <SettingsMenu compact={compact} extra={extraSettings} />
          {download}
        </div>
      </header>
    </div>
  );
}
