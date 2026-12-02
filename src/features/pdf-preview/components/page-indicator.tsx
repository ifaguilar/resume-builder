import { m } from "#/paraglide/messages.js";

export function PageIndicator({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-3 right-6 rounded-md bg-background/90 px-2 py-1 text-xs text-foreground tabular-nums shadow-sm"
    >
      {m.preview_page_count({ current, total })}
    </div>
  );
}
