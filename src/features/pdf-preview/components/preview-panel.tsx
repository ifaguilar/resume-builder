import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useState } from "react";
import type { ReactNode } from "react";

import type { PreviewStatus } from "#/features/pdf-preview/components/pdf-preview";
import { PreviewBar } from "#/features/pdf-preview/components/preview-bar";
import { PreviewError } from "#/features/pdf-preview/components/preview-error";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

const PdfPreview = lazy(
  () => import("#/features/pdf-preview/components/pdf-preview"),
);

const NO_PAGES: PreviewStatus = { current: 0, total: 0, stale: false };

function PreviewSkeleton() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      {m.preview_loading()}
    </div>
  );
}

// The bar sits outside the lazy preview, so its actions work before pdf.js
// has loaded.
export function PreviewPanel({
  resume,
  settings,
  actions,
}: {
  resume: Resume;
  settings: Settings;
  actions: ReactNode;
}) {
  const [status, setStatus] = useState(NO_PAGES);

  return (
    <div className="relative h-full bg-muted">
      <ClientOnly fallback={<PreviewSkeleton />}>
        <Suspense fallback={<PreviewSkeleton />}>
          <PdfPreview
            resume={resume}
            settings={settings}
            fallback={<PreviewSkeleton />}
            onStatusChange={setStatus}
          />
        </Suspense>
      </ClientOnly>
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center gap-2 *:pointer-events-auto">
        {status.stale ? <PreviewError /> : null}
        <PreviewBar current={status.current} total={status.total}>
          {actions}
        </PreviewBar>
      </div>
    </div>
  );
}
