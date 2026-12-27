import { CheckIcon } from "lucide-react";

export function ChecklistMark({ done }: { done: boolean }) {
  return done ? (
    <CheckIcon aria-hidden className="size-4 shrink-0 text-success" />
  ) : (
    <span
      aria-hidden
      className="size-4 shrink-0 rounded-full border-2 border-muted-foreground/40"
    />
  );
}
