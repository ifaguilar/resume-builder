import { Drawer } from "@base-ui/react/drawer";
import { useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

import { FULL_SNAP_POINT, PEEK_SNAP_POINT } from "#/features/design/constants";
import { SHORT_SCREEN_QUERY } from "#/features/editor/constants";
import { m } from "#/paraglide/messages.js";
import { DrawerHeader } from "#/shared/components/drawer-header";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function CustomizeDrawer({
  open,
  onClose,
  returnFocus,
  children,
}: {
  open: boolean;
  onClose: () => void;
  returnFocus: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const short = useMediaQuery(SHORT_SCREEN_QUERY);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <Drawer.Root
      open={open && mounted}
      onOpenChange={(next) => {
        if (!next) {
          onClose();
        }
      }}
      modal={false}
      snapPoints={[PEEK_SNAP_POINT, FULL_SNAP_POINT]}
      defaultSnapPoint={short ? FULL_SNAP_POINT : PEEK_SNAP_POINT}
    >
      <Drawer.Portal>
        <Drawer.Viewport className="pointer-events-none fixed inset-0 flex flex-col justify-end pt-14">
          <Drawer.Popup
            initialFocus={titleRef}
            finalFocus={returnFocus}
            className="pointer-events-auto relative top-(--drawer-swipe-movement-y) flex h-full translate-y-(--drawer-snap-point-offset) flex-col rounded-t-2xl border-t bg-background pb-(--drawer-snap-point-offset) shadow-2xl transition-all duration-500 ease-out outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:transition-none motion-reduce:transition-none"
          >
            <DrawerHeader titleRef={titleRef}>
              {m.editor_customize_title()}
            </DrawerHeader>
            <Drawer.Content className="min-h-0 flex-1">
              {children}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
