import { Download, FileIcon, FileDown } from "lucide-react";

import { WIDE_BAR_QUERY } from "#/features/editor/constants";
import { useExportJson } from "#/features/export/use-export-json";
import { useExportPdf } from "#/features/export/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function FileMenu({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const pdf = useExportPdf(form, settings);
  const { exportJson } = useExportJson(form, settings);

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
          <DropdownMenuItem onClick={() => void pdf.exportPdf()}>
            <FileDown />
            {m.export_pdf_button()}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={exportJson}>
            <Download />
            {m.export_json_button()}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
