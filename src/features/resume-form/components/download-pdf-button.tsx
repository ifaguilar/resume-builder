import { FileDownIcon } from "lucide-react";

import { useExportPdf } from "#/features/export/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";

export function DownloadPdfButton({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const pdf = useExportPdf(form, settings);
  return (
    <>
      <IconTooltip label={m.export_pdf_button()}>
        <Button
          className="shrink-0"
          aria-busy={pdf.status === "busy"}
          onClick={() => void pdf.exportPdf()}
        >
          <StatusIcon status={pdf.status} icon={<FileDownIcon />} />
          <span className="hidden @md/form:inline">
            {m.export_pdf_button()}
          </span>
        </Button>
      </IconTooltip>
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
