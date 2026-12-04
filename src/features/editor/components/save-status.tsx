import { cn } from "cn";
import { CheckIcon, Loader2Icon, TriangleAlertIcon } from "lucide-react";

import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "#/shared/components/ui/tooltip";
import { useValueStore } from "#/shared/lib/value-store";
import type { ValueStore } from "#/shared/lib/value-store";

function StatusText({ status }: { status: SaveStatus }) {
  if (status === "saving") {
    return <span className="truncate">{m.editor_save_saving()}</span>;
  }
  if (status === "saved") {
    return (
      <>
        <CheckIcon aria-hidden className="size-4 shrink-0" />
        <span className="truncate">{m.editor_save_saved()}</span>
      </>
    );
  }
  if (status === "failed") {
    return (
      <>
        <TriangleAlertIcon aria-hidden className="size-4 shrink-0" />
        <span className="truncate" title={m.editor_save_failed()}>
          {m.editor_save_failed()}
        </span>
      </>
    );
  }
  return null;
}

function StatusIconOnly({ status }: { status: SaveStatus }) {
  if (status === "idle") {
    return null;
  }
  const label =
    status === "saving"
      ? m.editor_save_saving()
      : status === "saved"
        ? m.editor_save_saved()
        : m.editor_save_failed();
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            aria-hidden
            className={cn(
              "flex shrink-0 text-muted-foreground",
              status === "failed" && "text-warning",
            )}
          />
        }
      >
        {status === "saving" ? (
          <Loader2Icon className="size-4 animate-spin" />
        ) : status === "saved" ? (
          <CheckIcon className="size-4" />
        ) : (
          <TriangleAlertIcon className="size-4" />
        )}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function SaveStatusIndicator({
  store,
  compact = false,
}: {
  store: ValueStore<SaveStatus>;
  compact?: boolean;
}) {
  const status = useValueStore(store);
  return (
    <>
      {compact ? (
        <StatusIconOnly status={status} />
      ) : (
        <p
          aria-hidden
          className={cn(
            "flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
            status === "failed" && "text-warning",
          )}
        >
          <StatusText status={status} />
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {status === "failed" ? m.editor_save_failed() : ""}
      </p>
    </>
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
