import {
  CSS_PX_PER_PT,
  REAL_SIZE_PERCENT,
} from "#/features/pdf-preview/constants";
import { pageScale } from "#/features/pdf-preview/page-scale";
import type { Zoom } from "#/features/pdf-preview/zoom-level";

export const FIT_ZOOM = "fit" satisfies Zoom;

const MIN_ZOOM = 50;
const MAX_ZOOM = 200;
const ZOOM_INCREMENT = 25;

export const ZOOM_STEPS: readonly number[] = Array.from(
  { length: (MAX_ZOOM - MIN_ZOOM) / ZOOM_INCREMENT + 1 },
  (_, index) => MIN_ZOOM + index * ZOOM_INCREMENT,
);

export function fitPercent(columnWidth: number, pageWidthPt: number): number {
  return Math.round(
    (pageScale(columnWidth, pageWidthPt, FIT_ZOOM) / CSS_PX_PER_PT) *
      REAL_SIZE_PERCENT,
  );
}

export function zoomPercent(zoom: Zoom, fit: number): number {
  return zoom === FIT_ZOOM ? fit : zoom;
}

export function zoomSteps(fit: number): number[] {
  return [...new Set([...ZOOM_STEPS, fit])].toSorted((a, b) => a - b);
}

export function zoomIn(zoom: Zoom, fit: number): number | undefined {
  const current = zoomPercent(zoom, fit);
  return zoomSteps(fit).find((step) => step > current);
}

export function zoomOut(zoom: Zoom, fit: number): number | undefined {
  const current = zoomPercent(zoom, fit);
  return zoomSteps(fit).findLast((step) => step < current);
}
