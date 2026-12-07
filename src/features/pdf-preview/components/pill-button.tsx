import { cn } from "cn";
import type { ComponentProps } from "react";

import { Button } from "#/shared/components/ui/button";

export function PillButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      className={cn(
        "hover:bg-neutral-200 aria-pressed:bg-neutral-200 aria-pressed:text-foreground aria-pressed:hover:bg-neutral-300 dark:hover:bg-neutral-700 dark:aria-pressed:bg-neutral-700 dark:aria-pressed:hover:bg-neutral-600",
        className,
      )}
      {...props}
    />
  );
}
