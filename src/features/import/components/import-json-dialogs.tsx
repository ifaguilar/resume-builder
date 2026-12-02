import { FileUpIcon } from "lucide-react";

import { JSON_FILE_ACCEPT } from "#/features/import/constants";
import type { JsonImport } from "#/features/import/use-import-json";
import { m } from "#/paraglide/messages.js";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "#/shared/components/ui/alert-dialog";

// The file picker and the dialogs an import can open. They live apart from
// whatever starts the import, so they outlast a menu that closes on click.
export function ImportJsonDialogs({ jsonImport }: { jsonImport: JsonImport }) {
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
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-warning/10 text-warning">
              <FileUpIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>{m.import_replace_title()}</AlertDialogTitle>
            <AlertDialogDescription>
              {m.import_replace_description()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            <AlertDialogAction onClick={jsonImport.confirm}>
              {m.import_replace_confirm()}
            </AlertDialogAction>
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
