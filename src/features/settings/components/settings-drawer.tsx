import { Drawer } from "@base-ui/react/drawer";
import { SettingsIcon } from "lucide-react";
import { useRef } from "react";

import { ColorSchemeField } from "#/features/color-scheme/color-scheme-field";
import { UiLanguageField } from "#/features/languages/components/ui-language-field";
import type { SettingsPanelProps } from "#/features/settings/components/settings-menu";
import { m } from "#/paraglide/messages.js";
import { DrawerHeader } from "#/shared/components/drawer-header";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";

export function SettingsDrawer({
  open,
  onOpenChange,
  finalFocus,
  extra,
  compact,
}: SettingsPanelProps & { compact: boolean }) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <IconTooltip label={m.settings_button()}>
        <Drawer.Trigger
          render={
            <Button variant="ghost" size={compact ? "icon-lg" : "icon-sm"} />
          }
        >
          <SettingsIcon />
        </Drawer.Trigger>
      </IconTooltip>
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 bg-black/40 transition-opacity duration-500 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
        <Drawer.Viewport className="fixed inset-0 flex flex-col justify-end pt-14">
          <Drawer.Popup
            initialFocus={titleRef}
            finalFocus={finalFocus}
            className="flex max-h-full translate-y-(--drawer-swipe-movement-y) flex-col rounded-t-2xl border-t bg-background shadow-2xl transition-transform duration-500 ease-out outline-none data-ending-style:translate-y-full data-starting-style:translate-y-full data-swiping:transition-none motion-reduce:transition-none"
          >
            <DrawerHeader titleRef={titleRef}>
              {m.settings_button()}
            </DrawerHeader>
            <Drawer.Content className="min-h-0 overflow-y-auto">
              <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 pt-4 pb-6">
                <UiLanguageField />
                <ColorSchemeField />
                {extra}
              </div>
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
