import type { ReactNode } from "react";

import { m } from "#/paraglide/messages.js";

export function PreviewBar({
  current,
  total,
  children,
}: {
  current: number;
  total: number;
  children: ReactNode;
}) {
  const multiPage = total > 1;
  if (!multiPage && !children) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 rounded-full border bg-background p-1 shadow-lg">
      {/* The preview's description already reads the page to screen readers. */}
      {multiPage ? (
        <span aria-hidden className="px-3 text-xs text-foreground tabular-nums">
          {m.preview_page_count({ current, total })}
        </span>
      ) : null}
      {children}
    </div>
  );
}
