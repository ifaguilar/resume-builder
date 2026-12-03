import { ArrowLeftIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

import { PANE_SLIDE_PX } from "#/features/editor/constants";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { fadeTransition } from "#/shared/lib/motion-transitions";

// Edit and Customize share the column. Both stay mounted, so the form keeps
// its step, scroll position and open cards; the hidden one is inert.
export function EditorPanes({
  customize,
  onBack,
  edit,
  design,
}: {
  customize: boolean;
  onBack: () => void;
  edit: ReactNode;
  design: ReactNode;
}) {
  const editRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(customize);

  // Like a page change, focus moves to the heading of the pane shown. Not on
  // load, where focus belongs to the page.
  useEffect(() => {
    if (shown.current === customize) {
      return;
    }
    shown.current = customize;
    if (customize) {
      titleRef.current?.focus();
      return;
    }
    // Every step is mounted; only the open one's heading is visible.
    [
      ...(editRef.current?.querySelectorAll<HTMLElement>(
        "[data-step-heading]",
      ) ?? []),
    ]
      .find((heading) => heading.checkVisibility())
      ?.focus({ preventScroll: true });
  }, [customize]);

  return (
    <div className="relative h-full">
      <motion.div
        ref={editRef}
        className="absolute inset-0"
        initial={false}
        animate={{
          opacity: customize ? 0 : 1,
          x: customize ? -PANE_SLIDE_PX : 0,
        }}
        transition={fadeTransition}
        inert={customize}
      >
        {edit}
      </motion.div>
      <motion.div
        className="absolute inset-0 flex flex-col bg-background"
        initial={false}
        animate={{
          opacity: customize ? 1 : 0,
          x: customize ? 0 : PANE_SLIDE_PX,
        }}
        transition={fadeTransition}
        inert={!customize}
      >
        <div className="flex items-center gap-2 border-b p-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeftIcon data-icon="inline-start" />
            {m.editor_customize_back()}
          </Button>
          <h2
            ref={titleRef}
            tabIndex={-1}
            className="text-base font-semibold outline-none"
          >
            {m.editor_customize_title()}
          </h2>
        </div>
        <div className="min-h-0 flex-1">{design}</div>
      </motion.div>
    </div>
  );
}
