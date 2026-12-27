import { lazy, Suspense, useState } from "react";
import type { ReactNode } from "react";

import { PageCountPill } from "#/features/pdf-preview/components/page-count-pill";
import type { PreviewStatus } from "#/features/pdf-preview/components/pdf-preview";
import {
  CenteredPreviewError,
  PreviewError,
} from "#/features/pdf-preview/components/preview-error";
import { ZoomControls } from "#/features/pdf-preview/components/zoom-controls";
import { REAL_SIZE_PERCENT } from "#/features/pdf-preview/constants";
import { usePreviewResume } from "#/features/pdf-preview/use-preview-resume";
import { FIT_ZOOM } from "#/features/pdf-preview/zoom";
import type { Zoom } from "#/features/pdf-preview/zoom-level";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

const NO_PAGES: PreviewStatus = {
  current: 0,
  total: 0,
  stale: false,
  fit: REAL_SIZE_PERCENT,
};

function PreviewUnavailable({
  overlay,
}: {
  overlay: (status: PreviewStatus) => ReactNode;
}) {
  return (
    <>
      <CenteredPreviewError />
      {overlay(NO_PAGES)}
    </>
  );
}

const PdfPreview = lazy(async () => {
  try {
    return await import("#/features/pdf-preview/components/pdf-preview");
  } catch {
    return { default: PreviewUnavailable };
  }
});

function PreviewSkeleton() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
      {m.preview_loading()}
    </div>
  );
}

export function PreviewPanel({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const resume = usePreviewResume(form);
  const [zoom, setZoom] = useState<Zoom>(FIT_ZOOM);

  function overlay(status: PreviewStatus) {
    return (
      <>
        <PageCountPill current={status.current} total={status.total} />
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-center gap-2 *:pointer-events-auto">
          {status.stale ? <PreviewError /> : null}
          <ZoomControls zoom={zoom} fit={status.fit} onZoomChange={setZoom} />
        </div>
      </>
    );
  }

  return (
    <div data-slot="preview" className="h-full bg-desk">
      <div className="relative h-full bg-glow">
        <Suspense
          fallback={
            <>
              <PreviewSkeleton />
              {overlay(NO_PAGES)}
            </>
          }
        >
          <PdfPreview
            resume={resume}
            settings={settings}
            zoom={zoom}
            fallback={<PreviewSkeleton />}
            overlay={overlay}
          />
        </Suspense>
      </div>
    </div>
  );
}
