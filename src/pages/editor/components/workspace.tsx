import { cn } from "cn";
import { useState } from "react";
import type { ReactNode, Ref } from "react";

import { ViewNav } from "#/pages/editor/components/view-nav";
import { SHORT_SCREEN_QUERY } from "#/pages/editor/constants";
import type { EditorView } from "#/pages/editor/constants";
import { m } from "#/paraglide/messages.js";
import { PaneBar } from "#/shared/components/pane-bar";
import { DESKTOP_QUERY } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function Workspace({
  view: wanted,
  onShow,
  hidden,
  notice,
  designTitleRef,
  edit,
  design,
  preview,
}: {
  view: EditorView;
  onShow: (view: EditorView) => void;
  hidden: boolean;
  notice: ReactNode;
  designTitleRef: Ref<HTMLHeadingElement>;
  edit: ReactNode;
  design: ReactNode;
  preview: ReactNode;
}) {
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const short = useMediaQuery(SHORT_SCREEN_QUERY);
  const view = desktop && wanted === "preview" ? "edit" : wanted;
  const designing = view === "design";
  const [firstView] = useState(view);
  const [moved, setMoved] = useState(false);
  const [designOpened, setDesignOpened] = useState(designing);
  if (view !== firstView && !moved) {
    setMoved(true);
  }
  if (designing && !designOpened) {
    setDesignOpened(true);
  }

  return (
    <div
      hidden={hidden}
      className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row"
    >
      <ViewNav view={view} onShow={onShow} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col-reverse overflow-hidden lg:flex-row">
        <div
          hidden={view === "preview"}
          className="min-h-0 flex-1 overflow-hidden bg-panel lg:w-3/10 lg:max-w-xl lg:min-w-100 lg:flex-none lg:border-r"
        >
          <div
            hidden={view !== "edit"}
            className={cn(
              "h-full",
              moved &&
                "animate-in duration-250 fade-in slide-in-from-bottom-2.5",
            )}
          >
            {edit}
          </div>
          <div
            hidden={!designing}
            className={cn(
              "@container/form flex h-full flex-col",
              moved &&
                "animate-in duration-250 fade-in slide-in-from-bottom-2.5",
            )}
          >
            <PaneBar>
              <h2
                ref={designTitleRef}
                tabIndex={-1}
                className="text-2xl font-semibold tracking-tight outline-none"
              >
                {m.editor_view_design()}
              </h2>
            </PaneBar>
            {designOpened ? design : null}
          </div>
        </div>
        <div
          hidden={!desktop && (view === "edit" || (designing && short))}
          className={cn(
            "min-h-0 min-w-0 lg:flex-1",
            designing ? "max-lg:h-2/5 max-lg:border-b" : "max-lg:flex-1",
            moved &&
              "duration-250 fade-in slide-in-from-bottom-2.5 max-lg:animate-in",
          )}
        >
          {preview}
        </div>
      </div>
      <div className="md:hidden">{notice}</div>
    </div>
  );
}
