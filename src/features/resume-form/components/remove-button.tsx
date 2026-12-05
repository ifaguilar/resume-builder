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
        "text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function RemoveTextButton(props: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      className="-ml-2.5 self-start hover:bg-destructive/10 hover:text-destructive focus-visible:text-destructive dark:hover:bg-destructive/20"
      {...props}
    />
  );
}
