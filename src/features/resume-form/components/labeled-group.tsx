import { cn } from "cn";
import type { ReactNode } from "react";

type LabeledGroupProps = {
  title: string;
  description?: string;
  variant?: "group" | "field";
  fieldName?: string;
  className?: string;
  children: ReactNode;
};

export function LabeledGroup({
  title,
  description,
  variant = "group",
  fieldName,
  className,
  children,
}: LabeledGroupProps) {
  const isGroup = variant === "group";

  return (
    <fieldset data-field={fieldName} className={cn("min-w-0", className)}>
      <legend
        className={cn("flex w-full flex-col gap-1", isGroup ? "mb-4" : "mb-2")}
      >
        <span
          className={cn(
            isGroup ? "text-base font-semibold" : "text-sm font-medium",
          )}
        >
          {title}
        </span>
        {description ? (
          <span className="text-sm text-muted-foreground">{description}</span>
        ) : null}
      </legend>
      {children}
    </fieldset>
  );
}
