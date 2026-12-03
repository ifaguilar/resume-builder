import { m } from "#/paraglide/messages.js";

export function PageCountPill({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  if (total <= 1) {
    return null;
  }
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute top-4 right-4 rounded-full border bg-background px-3 py-1 text-xs whitespace-nowrap text-foreground tabular-nums shadow-lg"
    >
      {m.preview_page_count({ current, total })}
    </span>
  );
}
