import type { ReactNode } from "react";

export function PaneBar({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-16 shrink-0 items-center gap-1 border-b border-transparent px-4 transition-colors has-[+[data-overflow-y-start]]:border-border @lg/form:px-6">
      {children}
    </div>
  );
}
