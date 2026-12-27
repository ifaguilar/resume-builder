import type { ReactNode } from "react";

import { SaveFailedStrip } from "#/pages/editor/components/save-status";
import type { EditorView } from "#/pages/editor/constants";
import type { SaveStatus } from "#/pages/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "#/shared/components/ui/tabs";
import type { ValueStore } from "#/shared/lib/value-store";

export function PhoneLayout({
  view,
  onShow,
  saveStatus,
  edit,
  preview,
  drawer,
  hidden,
}: {
  view: EditorView;
  onShow: (view: EditorView) => void;
  saveStatus: ValueStore<SaveStatus>;
  edit: ReactNode;
  preview: ReactNode;
  drawer: ReactNode;
  hidden: boolean;
}) {
  return (
    <Tabs
      value={view === "edit" ? "edit" : "preview"}
      onValueChange={(next) => onShow(next === "edit" ? "edit" : "preview")}
      hidden={hidden}
      className="@container/phone min-h-0 flex-1 gap-0"
    >
      <div className="border-b px-3 py-2 @lg/phone:px-6">
        <TabsList
          aria-label={m.editor_view_label()}
          className="w-full group-data-horizontal/tabs:h-10"
        >
          <TabsTrigger value="edit" className="px-3">
            {m.editor_view_edit()}
          </TabsTrigger>
          <TabsTrigger value="preview" className="px-3">
            {m.editor_view_preview()}
          </TabsTrigger>
        </TabsList>
      </div>
      <div className="sm:hidden">
        <SaveFailedStrip store={saveStatus} />
      </div>
      <TabsContent value="edit" keepMounted className="min-h-0">
        {edit}
      </TabsContent>
      <TabsContent value="preview" keepMounted className="min-h-0">
        {preview}
      </TabsContent>
      {drawer}
    </Tabs>
  );
}
