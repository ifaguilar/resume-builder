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
import type { ValueStore } from "#/shared/lib/value-store";

export function PhoneLayout({
  view,
  onShow,
  header,
  saveStatus,
  edit,
  preview,
  drawer,
  page,
}: {
  view: EditorView;
  onShow: (view: EditorView) => void;
  header: ReactNode;
  saveStatus: ValueStore<SaveStatus>;
  edit: ReactNode;
  preview: ReactNode;
  drawer: ReactNode;
  page: ReactNode;
}) {
  return (
    <Tabs
      value={view === "edit" ? "edit" : "preview"}
      onValueChange={(next) => onShow(next === "edit" ? "edit" : "preview")}
      className="@container/phone h-dvh gap-0"
    >
      {header}
      {page}
      <div hidden={page !== undefined} className="flex min-h-0 flex-1 flex-col">
        <div className="border-b px-3 py-2 @lg/phone:px-6">
          <TabsList
            aria-label={m.editor_view_tabs()}
            className="w-full group-data-horizontal/tabs:h-10"
          >
            <TabsTrigger value="edit" className="px-3">
              {m.editor_tab_edit()}
            </TabsTrigger>
            <TabsTrigger value="preview" className="px-3">
              {m.editor_tab_preview()}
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
      </div>
      {drawer}
    </Tabs>
  );
}
