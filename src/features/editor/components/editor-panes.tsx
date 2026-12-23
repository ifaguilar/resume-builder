import { ArrowLeftIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { PANE_SLIDE_PX } from "#/features/editor/constants";
import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";
import { fadeTransition } from "#/shared/lib/motion-transitions";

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
  const [opened, setOpened] = useState(customize);
  if (customize && !opened) {
    setOpened(true);
  }

  useEffect(() => {
    if (shown.current === customize) {
      return;
    }
    shown.current = customize;
    if (customize) {
      titleRef.current?.focus();
      return;
    }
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
        <div className="flex items-center gap-2 border-b px-6 py-2">
          <Button variant="ghost" size="sm" className="-ml-2" onClick={onBack}>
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
        <div className="min-h-0 flex-1">{opened ? design : null}</div>
      </motion.div>
    </div>
  );
}
