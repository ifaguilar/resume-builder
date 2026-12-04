import { getRouteApi } from "@tanstack/react-router";
import {
  Download,
  FileIcon,
  FileDown,
  FilePlusIcon,
  Upload,
} from "lucide-react";
import { useState } from "react";

import { blankDraft } from "#/features/editor/blank-draft";
import {
  DEFAULT_EDITOR_VIEW,
  WIDE_BAR_QUERY,
} from "#/features/editor/constants";
import type { Replacement } from "#/features/editor/constants";
import { useExportJson } from "#/features/export/use-export-json";
import { useExportPdf } from "#/features/export/use-export-pdf";
import { ImportJsonDialogs } from "#/features/import/components/import-json-dialogs";
import { useImportJson } from "#/features/import/use-import-json";
import { hasResumeContent } from "#/features/resume-form/has-content";
import { DEFAULT_STEP } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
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
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/");

export function FileMenu({
  form,
  settings,
  onReplace,
}: {
  form: ResumeForm;
  settings: Settings;
  onReplace: (draft: Draft, replacement: Replacement) => void;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const pdf = useExportPdf(form, settings);
  const navigate = editorRoute.useNavigate();
  const jsonImport = useImportJson({
    form,
    onImport: (draft) => onReplace(draft, "import"),
  });
  const { exportJson } = useExportJson(form, settings);
  const [confirmingBlank, setConfirmingBlank] = useState(false);

  function startBlank() {
    setConfirmingBlank(false);
    void navigate({
      search: (prev) => ({
        ...prev,
        step: DEFAULT_STEP,
        view: DEFAULT_EDITOR_VIEW,
      }),
      replace: true,
    });
    onReplace(blankDraft(form.state.values, settings), "new");
  }

  return (
    <>
      <DropdownMenu>
        {compact ? (
          <IconTooltip label={m.editor_file_menu()}>
            <DropdownMenuTrigger
              render={<Button variant="ghost" size="icon-lg" />}
              aria-busy={pdf.status === "busy"}
            >
              <StatusIcon status={pdf.status} icon={<FileIcon />} />
            </DropdownMenuTrigger>
          </IconTooltip>
        ) : (
          <DropdownMenuTrigger
            render={<Button variant="outline" size="sm" />}
            aria-busy={pdf.status === "busy"}
          >
            <StatusIcon status={pdf.status} icon={<FileIcon />} />
            {m.editor_file_menu()}
          </DropdownMenuTrigger>
        )}
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem
            onClick={() => {
              if (hasResumeContent(form.state.values)) {
                setConfirmingBlank(true);
              } else {
                startBlank();
              }
            }}
          >
            <FilePlusIcon />
            {m.editor_new_blank()}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={jsonImport.pick}>
            <Upload />
            {m.import_json_button()}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportJson}>
            <Download />
            {m.export_json_button()}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void pdf.exportPdf()}>
            <FileDown />
            {m.export_pdf_button()}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ImportJsonDialogs jsonImport={jsonImport} onExportFirst={exportJson} />
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
      <AlertDialog open={confirmingBlank} onOpenChange={setConfirmingBlank}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{m.editor_new_blank_title()}</AlertDialogTitle>
            <AlertDialogDescription>
              {m.editor_new_blank_description()}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              variant="outline"
              className="sm:mr-auto"
              onClick={exportJson}
            >
              <Download data-icon="inline-start" />
              {m.shared_export_json_first()}
            </AlertDialogAction>
            <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            <DestructiveAction onClick={startBlank}>
              <FilePlusIcon data-icon="inline-start" />
              {m.editor_new_blank_confirm()}
            </DestructiveAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
