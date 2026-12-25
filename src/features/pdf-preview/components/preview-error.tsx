import { TriangleAlertIcon } from "lucide-react";

import { m } from "#/paraglide/messages.js";

export function PreviewError() {
  return (
    <output className="flex items-center gap-2 rounded-xl border border-warning/30 bg-background p-3 text-sm shadow-sm">
      <TriangleAlertIcon className="size-4 shrink-0 text-warning" aria-hidden />
      {m.preview_error()}
    </output>
  );
}

export function CenteredPreviewError() {
  return (
    <div className="flex h-full items-center justify-center p-4">
      <PreviewError />
    </div>
  );
}
