import { getLocale } from "#/paraglide/runtime.js";

const PERCENT_SCALE = 100;

export function formatGain(points: number): string {
  return new Intl.NumberFormat(getLocale(), {
    style: "percent",
    signDisplay: "always",
  }).format(points / PERCENT_SCALE);
}
