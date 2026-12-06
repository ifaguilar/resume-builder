import { cn } from "cn";
import { CheckIcon, Loader2Icon, TriangleAlertIcon } from "lucide-react";

import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";
import { useValueStore } from "#/shared/lib/value-store";
import type { ValueStore } from "#/shared/lib/value-store";

function StatusLabel({ status }: { status: SaveStatus }) {
  if (status === "saving") {
    return m.editor_save_saving();
  }
  if (status === "saved") {
    return m.editor_save_saved();
  }
  return m.editor_save_failed_short();
}

export function SaveStatusMark({
  status,
  compact,
}: {
  status: SaveStatus;
  compact: boolean;
}) {
  if (status === "idle") {
    return null;
  }
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center gap-1 text-sm font-normal text-muted-foreground",
        status === "failed" && "text-warning",
      )}
    >
      {status === "saving" ? (
        <Loader2Icon className="animate-spin" />
      ) : status === "saved" ? (
        <CheckIcon />
      ) : (
        <TriangleAlertIcon />
      )}
      {compact ? null : <StatusLabel status={status} />}
    </span>
  );
}

export function SaveFailedAnnouncer({ status }: { status: SaveStatus }) {
  return (
    <p aria-live="polite" className="sr-only">
      {status === "failed" ? m.editor_save_failed() : ""}
    </p>
  );
}

export function SaveFailedStrip({ store }: { store: ValueStore<SaveStatus> }) {
  const status = useValueStore(store);
  if (status !== "failed") {
    return null;
  }
  return (
    <p className="shrink-0 border-b border-warning/30 bg-warning/5 px-3 py-2 text-sm text-warning">
      {m.editor_save_failed()}
    </p>
  );
}
