import { CSS_PX_PER_PT } from "#/features/pdf-preview/constants";

// Fits the page to the column, but never past its real size: on a wide
// screen a full-width page showed only its top third.
export function pageScale(columnWidth: number, pageWidthPt: number): number {
  return Math.min(columnWidth / pageWidthPt, CSS_PX_PER_PT);
}
