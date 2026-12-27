import { cn } from "cn";

export function LanguageCode({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-4 shrink-0 items-center justify-center text-xs font-semibold tracking-tight uppercase",
        className,
      )}
    >
      {code}
    </span>
  );
}
