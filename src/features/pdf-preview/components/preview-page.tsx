import type { Ref } from "react";
import { useEffect, useRef } from "react";

import {
  CSS_PX_PER_PT,
  TEXT_SCALE_PROPERTY,
} from "#/features/pdf-preview/constants";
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
      className="relative mx-auto w-full overflow-hidden bg-white shadow-md"
      style={{
        aspectRatio: `${page.width} / ${page.height}`,
        maxWidth: page.width * CSS_PX_PER_PT,
      }}
    >
      <div ref={contentRef} className="size-full" />
    </div>
  );
}
