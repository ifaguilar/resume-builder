import type { ReactNode } from "react";

import { Separator } from "#/shared/components/ui/separator";

export function PreviewBar({
  zoom,
  children,
}: {
  zoom: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border bg-background p-1 shadow-lg">
      {zoom}
      <Separator orientation="vertical" className="mx-1 my-1" />
      {children}
    </div>
  );
}
