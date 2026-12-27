import { getLocale } from "#/paraglide/runtime.js";

const PERCENT_SCALE = 100;
const formats = new Map<string, Intl.NumberFormat>();

function percentFormat(signed: boolean): Intl.NumberFormat {
  const key = `${getLocale()}:${String(signed)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(getLocale(), {
      style: "percent",
      signDisplay: signed ? "always" : "auto",
    });
    formats.set(key, format);
  }
  return format;
}

export function formatPercent(points: number): string {
  return percentFormat(false).format(points / PERCENT_SCALE);
}

export function formatGain(points: number): string {
  return percentFormat(true).format(points / PERCENT_SCALE);
}
