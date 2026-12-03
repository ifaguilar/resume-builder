import type { ReactNode } from "react";

import { SaveFailedStrip } from "#/features/editor/components/save-status";
import type { EditorView } from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "#/shared/components/ui/tabs";

export function PhoneLayout({
  view,
  onShow,
  header,
  saveStatus,
  edit,
  preview,
  drawer,
}: {
  view: EditorView;
  onShow: (view: EditorView) => void;
  header: (tabs: ReactNode) => ReactNode;
  saveStatus: SaveStatus;
  edit: ReactNode;
  preview: ReactNode;
  drawer: ReactNode;
}) {
  return (
    <Tabs
      value={view === "edit" ? "edit" : "preview"}
      onValueChange={(next) => onShow(next === "edit" ? "edit" : "preview")}
      className="h-dvh gap-0"
    >
      {header(
        <TabsList
          aria-label={m.editor_view_tabs()}
          className="max-w-60 flex-1 group-data-horizontal/tabs:h-10"
        >
          <TabsTrigger value="edit" className="px-3">
            {m.editor_tab_edit()}
          </TabsTrigger>
          <TabsTrigger value="preview" className="px-3">
            {m.editor_tab_preview()}
          </TabsTrigger>
        </TabsList>,
      )}
      <div className="sm:hidden">
        <SaveFailedStrip status={saveStatus} />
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
