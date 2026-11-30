import { FileUpIcon, Upload } from "lucide-react";
import { use, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  IMPORT_ERROR_MESSAGES,
  JSON_FILE_ACCEPT,
} from "#/features/import/constants";
import { fromJson } from "#/features/import/json-import";
import type { ImportResult } from "#/features/import/json-import";
import { hasContent } from "#/features/resume-form/has-content";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import type { Notice } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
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
import { Button } from "#/shared/components/ui/button";
import { useFeedback } from "#/shared/lib/use-feedback";

async function readImport(file: File): Promise<ImportResult> {
  try {
    return fromJson(await file.text());
  } catch {
    return { ok: false, message: IMPORT_ERROR_MESSAGES.unreadable() };
  }
}

// An import remounts the whole editor, this button included, so the new
// button learns from `imported` that it should confirm the import.
export function ImportJsonButton({
  form,
  imported,
  onImport,
}: {
  form: ResumeForm;
  imported: boolean;
  onImport: (draft: Draft) => void;
}) {
  const done = useFeedback(imported);
  const announce = use(AnnounceContext);

  useEffect(() => {
    if (imported) {
      announce(m.import_json_done());
    }
  }, [imported, announce]);

  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Draft | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Cleared so picking the same file again still fires a change.
    input.value = "";
    if (!file) {
      return;
    }

    const result = await readImport(file);
    if (!result.ok) {
      setNotice({ title: m.import_error_title(), message: result.message });
    } else if (hasContent(form.state.values)) {
      setPending(result.draft);
    } else {
      onImport(result.draft);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => inputRef.current?.click()}
      >
        <StatusIcon status={done.shown ? "done" : "idle"} icon={<Upload />} />
        {m.import_json_button()}
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={JSON_FILE_ACCEPT}
        className="hidden"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => void handleFile(event)}
      />
      <AlertDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) {
            setPending(null);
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
            <AlertDialogAction
              onClick={() => {
                if (pending) {
                  onImport(pending);
                }
                setPending(null);
              }}
            >
              {m.import_replace_confirm()}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <NoticeDialog notice={notice} onClose={() => setNotice(null)} />
    </>
  );
}
