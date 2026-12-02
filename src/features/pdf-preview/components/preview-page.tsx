import type { Ref } from "react";
import { useEffect, useRef } from "react";

import { TEXT_SCALE_PROPERTY } from "#/features/pdf-preview/constants";
import type { DrawnPage } from "#/features/pdf-preview/use-pdf-preview";

export function PreviewPage({
  page,
  ref,
}: {
  page: DrawnPage;
  ref: Ref<HTMLDivElement>;
}) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const content = contentRef.current;
    if (!content) {
      return;
    }
    content.style.setProperty(TEXT_SCALE_PROPERTY, String(page.scale));
    content.replaceChildren(page.canvas, page.textLayer);
  }, [page]);

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden bg-white shadow-md"
      style={{ aspectRatio: `${page.width} / ${page.height}` }}
    >
      <div ref={contentRef} className="size-full" />
    </div>
  );
}
