import { cn } from "cn";
import { CheckIcon, TriangleAlertIcon } from "lucide-react";

import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";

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

export function SaveStatusIndicator({ status }: { status: SaveStatus }) {
  return (
    <>
      <p
        // Saving and Saved change with every edit, so only the failure is
        // announced, through the live region below.
        aria-hidden
        className={cn(
          "flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground",
          status === "failed" && "text-warning",
        )}
      >
        <StatusText status={status} />
      </p>
      <p aria-live="polite" className="sr-only">
        {status === "failed" ? m.editor_save_failed() : ""}
      </p>
    </>
  );
}
