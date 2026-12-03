import { Download, Upload } from "lucide-react";

import { JSON_FILE_ACCEPT } from "#/features/import/constants";
import type { JsonImport } from "#/features/import/use-import-json";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "#/shared/components/ui/alert-dialog";

// The file picker and the dialogs an import can open. They live apart from
// whatever starts the import, so they outlast a menu that closes on click.
export function ImportJsonDialogs({
  jsonImport,
  onExportFirst,
}: {
  jsonImport: JsonImport;
  onExportFirst: () => void;
}) {
  return (
    <>
      <input
        ref={jsonImport.inputRef}
        type="file"
        accept={JSON_FILE_ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => void jsonImport.handleFile(event)}
      />
      <AlertDialog
        open={jsonImport.pending !== null}
        onOpenChange={(open) => {
          if (!open) {
            jsonImport.cancel();
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.import_replace_title()}</AlertDialogTitle>
            <AlertDialogDescription>
              {m.import_replace_description()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              variant="outline"
              className="sm:mr-auto"
              onClick={onExportFirst}
            >
              <Download data-icon="inline-start" />
              {m.shared_export_json_first()}
            </AlertDialogAction>
            <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            <DestructiveAction onClick={jsonImport.confirm}>
              <Upload data-icon="inline-start" />
              {m.import_replace_confirm()}
            </DestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <NoticeDialog
        notice={jsonImport.notice}
        onClose={jsonImport.clearNotice}
      />
    </>
  );
}
