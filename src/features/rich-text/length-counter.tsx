import { cn } from "cn";

import { blocksText, parseBlocks } from "#/features/resume/markdown-blocks";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";

type LengthCounterProps = {
  id: string;
  value: string;
  limit: number;
};

const numberFormats = new Map<string, Intl.NumberFormat>();

function formatCount(count: number): string {
  const locale = getLocale();
  let format = numberFormats.get(locale);
  if (!format) {
    format = new Intl.NumberFormat(locale);
    numberFormats.set(locale, format);
  }
  return format.format(count);
}

export function printedLength(value: string): number {
  return blocksText(parseBlocks(value)).trim().length;
}

export function LengthCounter({ id, value, limit }: LengthCounterProps) {
  const count = printedLength(value);
  const over = count > limit;
  const numbers = { count: formatCount(count), limit: formatCount(limit) };
  return (
    <p
      id={id}
      className={cn(
        "relative shrink-0 text-sm text-muted-foreground tabular-nums",
        over && "text-warning",
      )}
    >
      <span aria-hidden="true">{m.form_length_count(numbers)}</span>
      <span className="sr-only">{m.form_length_count_label(numbers)}</span>
    </p>
  );
}
