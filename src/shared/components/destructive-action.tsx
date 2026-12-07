import { cn } from "cn";
import type { ComponentProps } from "react";

import { AlertDialogAction } from "#/shared/components/ui/alert-dialog";

export function DestructiveAction({
  className,
  ...props
}: ComponentProps<typeof AlertDialogAction>) {
  return (
    <AlertDialogAction
      className={cn(
        "bg-destructive-strong text-destructive-strong-foreground hover:bg-destructive-strong-hover focus-visible:border-destructive-strong/40 focus-visible:ring-destructive-strong/30",
        className,
      )}
      {...props}
    />
  );
}
