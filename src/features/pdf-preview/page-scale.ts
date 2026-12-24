import {
  CSS_PX_PER_PT,
  REAL_SIZE_PERCENT,
} from "#/features/pdf-preview/constants";
import type { Zoom } from "#/features/pdf-preview/zoom-level";

export function pageScale(
  columnWidth: number,
  pageWidthPt: number,
  zoom: Zoom = "fit",
): number {
  if (zoom !== "fit") {
    return (zoom / REAL_SIZE_PERCENT) * CSS_PX_PER_PT;
  }
  return Math.min(columnWidth / pageWidthPt, CSS_PX_PER_PT);
}
