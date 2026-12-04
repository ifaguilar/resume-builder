import { cn } from "cn";
import type { ReactNode, RefObject } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { PreviewError } from "#/features/pdf-preview/components/preview-error";
import { PreviewPage } from "#/features/pdf-preview/components/preview-page";
import {
  PAGE_REDRAW_DEBOUNCE_MS,
  PAGE_VISIBILITY_STEPS,
  REAL_SIZE_PERCENT,
} from "#/features/pdf-preview/constants";
import { pageScale } from "#/features/pdf-preview/page-scale";
import { usePdfPreview } from "#/features/pdf-preview/use-pdf-preview";
import { mostVisiblePage } from "#/features/pdf-preview/visible-page";
import { FIT_ZOOM, fitPercent } from "#/features/pdf-preview/zoom";
import type { Zoom } from "#/features/pdf-preview/zoom";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { registerFonts } from "#/features/templates/fonts/register-fonts";
import { m } from "#/paraglide/messages.js";

registerFonts();

const VISIBILITY_THRESHOLDS = Array.from(
  { length: PAGE_VISIBILITY_STEPS + 1 },
  (_, step) => step / PAGE_VISIBILITY_STEPS,
);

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

export type PreviewStatus = {
  current: number;
  total: number;
  stale: boolean;
  fit: number;
};

const HALF = 2;

function useReadingSpot(scrollRef: RefObject<HTMLElement | null>, zoom: Zoom) {
  const spot = useRef({ top: 0, center: 0 });
  const shownZoom = useRef(zoom);

  function remember() {
    const element = scrollRef.current;
    if (!element) {
      return;
    }
    spot.current = {
      top: element.scrollTop / element.scrollHeight,
      center:
        (element.scrollLeft + element.clientWidth / HALF) / element.scrollWidth,
    };
  }

  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || shownZoom.current === zoom) {
      return;
    }
    shownZoom.current = zoom;
    element.scrollTop = spot.current.top * element.scrollHeight;
    element.scrollLeft =
      spot.current.center * element.scrollWidth - element.clientWidth / HALF;
  }, [scrollRef, zoom]);

  return remember;
}

export default function PdfPreview({
  resume,
  settings,
  zoom,
  fallback,
  overlay,
  drawerOpen,
}: {
  resume: Resume;
  settings: Settings;
  zoom: Zoom;
  fallback: ReactNode;
  overlay: (status: PreviewStatus) => ReactNode;
  drawerOpen: boolean;
}) {
  const column = usePageWidth();
  const { pages, error } = usePdfPreview(resume, settings, column.width, zoom);
  const pageCount = pages?.length ?? 0;
  const { scrollRef, pageRefs, current } = useCurrentPage(pageCount);
  const descriptionId = useId();
  const multiPage = pageCount > 1;
  const stale = Boolean(pages && error);
  const firstPageWidth = pages?.[0]?.width;
  const fit =
    firstPageWidth === undefined
      ? REAL_SIZE_PERCENT
      : fitPercent(column.width, firstPageWidth);
  const rememberReadingSpot = useReadingSpot(scrollRef, zoom);
  const zoomed = zoom !== FIT_ZOOM;

  return (
    <>
      <div className="relative h-full">
        <section
          ref={scrollRef}
          onScroll={rememberReadingSpot}
          aria-label={m.preview_title()}
          aria-describedby={multiPage ? descriptionId : undefined}
          className="h-full scrollbar-gutter-stable overflow-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
        >
          <div ref={column.ref} aria-hidden className="h-0 px-4 xl:px-8" />
          <div
            className={cn(
              "flex flex-col gap-4 px-4 pt-4 pb-20 xl:px-8 xl:pt-8",
              zoomed && "w-max min-w-full",
            )}
          >
            {pages?.map((page, index) => (
              <PreviewPage
                key={page.number}
                page={page}
                width={
                  zoomed
                    ? page.width * pageScale(column.width, page.width, zoom)
                    : undefined
                }
                ref={(element) => {
                  pageRefs.current[index] = element;
                }}
              />
            ))}
          </div>
          {drawerOpen ? <div aria-hidden className="h-1/2" /> : null}
        </section>
        {multiPage ? (
          <p id={descriptionId} className="sr-only">
            {m.preview_page_indicator({
              current: current + 1,
              total: pageCount,
            })}
          </p>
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
      </div>
      {overlay({ current: current + 1, total: pageCount, stale, fit })}
    </>
  );
}
