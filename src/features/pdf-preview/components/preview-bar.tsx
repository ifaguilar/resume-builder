import type { ReactNode } from "react";

import { m } from "#/paraglide/messages.js";
import { Separator } from "#/shared/components/ui/separator";

function BarSeparator() {
  return <Separator orientation="vertical" className="mx-1 my-1" />;
}

export function PreviewBar({
  current,
  total,
  zoom,
  children,
}: {
  current: number;
  total: number;
  zoom: ReactNode;
  children: ReactNode;
}) {
  const multiPage = total > 1;

  return (
    <div className="flex items-center gap-1 rounded-full border bg-background p-1 shadow-lg">
      {multiPage ? (
        <>
          <span
            aria-hidden
            className="px-3 text-xs text-foreground tabular-nums"
          >
            {m.preview_page_count({ current, total })}
          </span>
          <BarSeparator />
        </>
      ) : null}
      <div className="hidden items-center gap-1 self-stretch lg:flex">
        {zoom}
        <BarSeparator />
      </div>
      {children}
    </div>
  );
}
