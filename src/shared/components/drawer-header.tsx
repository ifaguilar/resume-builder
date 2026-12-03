import { Drawer } from "@base-ui/react/drawer";
import type { ReactNode, Ref } from "react";

import { m } from "#/paraglide/messages.js";
import { Button } from "#/shared/components/ui/button";

export function DrawerHeader({
  titleRef,
  children,
}: {
  titleRef: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  return (
    <div className="flex shrink-0 touch-none flex-col border-b select-none">
      <div className="mx-auto mt-2 h-1 w-12 rounded-full bg-muted-foreground/40" />
      <div className="flex items-center justify-between gap-2 px-4 py-2">
        <Drawer.Title
          ref={titleRef}
          tabIndex={-1}
          className="text-base font-semibold outline-none"
        >
          {children}
        </Drawer.Title>
        <Drawer.Close render={<Button variant="secondary" size="sm" />}>
          {m.shared_done()}
        </Drawer.Close>
      </div>
    </div>
  );
}
