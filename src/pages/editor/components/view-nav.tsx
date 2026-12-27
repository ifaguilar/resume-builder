import { cn } from "cn";
import { FileTextIcon, PaletteIcon, PencilIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { EditorView } from "#/pages/editor/constants";
import { m } from "#/paraglide/messages.js";

function ViewButton({
  current,
  icon,
  className,
  onClick,
  children,
}: {
  current: boolean;
  icon: ReactNode;
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={current ? "page" : undefined}
      onClick={onClick}
      className={cn(
        "relative flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 lg:h-16 lg:flex-none",
        current
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      {icon}
      <span className="max-w-full truncate">{children}</span>
    </button>
  );
}

export function ViewNav({
  view,
  onShow,
}: {
  view: EditorView;
  onShow: (view: EditorView) => void;
}) {
  return (
    <nav
      aria-label={m.editor_view_label()}
      className="shrink-0 border-t bg-background p-1.5 lg:w-22 lg:border-t-0 lg:border-r lg:p-2 max-lg:dark:bg-card"
    >
      <div className="relative flex lg:flex-col lg:gap-1">
        <span
          aria-hidden
          className={cn(
            "absolute top-0 left-0 h-full w-1/3 rounded-lg bg-selected transition-transform duration-250 ease-out lg:h-16 lg:w-full",
            view === "design" &&
              "translate-x-full lg:translate-x-0 lg:translate-y-17",
            view === "preview" && "translate-x-2/1 lg:translate-x-0",
          )}
        />
        <ViewButton
          current={view === "edit"}
          icon={<PencilIcon aria-hidden className="size-5" />}
          onClick={() => onShow("edit")}
        >
          {m.editor_view_edit()}
        </ViewButton>
        <ViewButton
          current={view === "design"}
          icon={<PaletteIcon aria-hidden className="size-5" />}
          onClick={() => onShow("design")}
        >
          {m.editor_view_design()}
        </ViewButton>
        <ViewButton
          current={view === "preview"}
          icon={<FileTextIcon aria-hidden className="size-5" />}
          className="lg:hidden"
          onClick={() => onShow("preview")}
        >
          {m.editor_view_preview()}
        </ViewButton>
      </div>
    </nav>
  );
}
