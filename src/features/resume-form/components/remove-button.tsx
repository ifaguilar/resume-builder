import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button } from "#/shared/components/ui/button";

export function RemoveButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      className={cn(
        "text-destructive hover:bg-destructive/10 hover:text-destructive-hover focus-visible:border-destructive/40 focus-visible:text-destructive-hover focus-visible:ring-destructive/20 dark:hover:bg-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export function RemoveTextButton(props: ComponentProps<typeof Button>) {
  return (
    <RemoveButton size="default" className="-ml-2.5 self-start" {...props} />
  );
}
