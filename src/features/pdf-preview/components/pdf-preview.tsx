import { TriangleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { PageIndicator } from "#/features/pdf-preview/components/page-indicator";
import { PreviewPage } from "#/features/pdf-preview/components/preview-page";
import {
  PAGE_REDRAW_DEBOUNCE_MS,
  PAGE_VISIBILITY_STEPS,
} from "#/features/pdf-preview/constants";
import { usePdfPreview } from "#/features/pdf-preview/use-pdf-preview";
import { mostVisiblePage } from "#/features/pdf-preview/visible-page";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { registerFonts } from "#/features/templates/fonts/register-fonts";
import { m } from "#/paraglide/messages.js";

registerFonts();

const VISIBILITY_THRESHOLDS = Array.from(
  { length: PAGE_VISIBILITY_STEPS + 1 },
  (_, step) => step / PAGE_VISIBILITY_STEPS,
);

function PreviewError() {
  return (
    <output className="flex items-center gap-2 rounded-xl border border-warning/30 bg-background p-3 text-sm shadow-sm">
      <TriangleAlertIcon className="size-4 shrink-0 text-warning" aria-hidden />
      {m.preview_error()}
    </output>
  );
}

// The width pages are drawn at: the first measurement at once, later ones
// (a panel drag) once they settle. Pages scale with CSS in between.
function usePageWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const element = ref.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let measured = false;
    const observer = new ResizeObserver(([entry]) => {
      const next = Math.floor(entry?.contentRect.width ?? 0);
      clearTimeout(timer);
      if (!measured) {
        measured = true;
        setWidth(next);
        return;
      }
      timer = setTimeout(() => setWidth(next), PAGE_REDRAW_DEBOUNCE_MS);
    });
    if (element) {
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  return { ref, width };
}

function useCurrentPage(pageCount: number) {
  const scrollRef = useRef<HTMLElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const root = scrollRef.current;
    const heights = Array.from({ length: pageCount }, () => 0);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const index = pageRefs.current.indexOf(
            entry.target instanceof HTMLDivElement ? entry.target : null,
          );
          if (index >= 0) {
            heights[index] = entry.intersectionRect.height;
          }
        }
        setCurrent((previous) => mostVisiblePage(heights, previous));
      },
      { root, threshold: VISIBILITY_THRESHOLDS },
    );
    for (const page of pageRefs.current.slice(0, pageCount)) {
      if (page) {
        observer.observe(page);
      }
    }
    return () => observer.disconnect();
  }, [pageCount]);

  return {
    scrollRef,
    pageRefs,
    current: Math.min(current, Math.max(pageCount - 1, 0)),
  };
}

// Loaded only through React.lazy in preview-panel.tsx, so react-pdf and
// pdf.js never run on the server and stay out of the main bundle.
export default function PdfPreview({
  resume,
  settings,
  fallback,
}: {
  resume: Resume;
  settings: Settings;
  fallback: ReactNode;
}) {
  const column = usePageWidth();
  const { pages, error } = usePdfPreview(resume, settings, column.width);
  const pageCount = pages?.length ?? 0;
  const { scrollRef, pageRefs, current } = useCurrentPage(pageCount);
  const descriptionId = useId();
  const multiPage = pageCount > 1;

  return (
    <div className="relative h-full">
      <section
        ref={scrollRef}
        aria-label={m.preview_title()}
        aria-describedby={multiPage ? descriptionId : undefined}
        className="h-full scrollbar-gutter-stable overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <div ref={column.ref} className="flex flex-col gap-4 p-8">
          {pages?.map((page, index) => (
            <PreviewPage
              key={page.number}
              page={page}
              ref={(element) => {
                pageRefs.current[index] = element;
              }}
            />
          ))}
        </div>
      </section>
      {multiPage ? (
        <>
          <PageIndicator current={current + 1} total={pageCount} />
          <p id={descriptionId} className="sr-only">
            {m.preview_page_indicator({
              current: current + 1,
              total: pageCount,
            })}
          </p>
        </>
      ) : null}
      {pages ? null : (
        <div className="absolute inset-0">
          {error ? (
            <div className="flex h-full items-center justify-center p-4">
              <PreviewError />
            </div>
          ) : (
            fallback
          )}
        </div>
      )}
      {pages && error ? (
        <div className="absolute inset-x-4 bottom-4 flex justify-center">
          <PreviewError />
        </div>
      ) : null}
    </div>
  );
}
