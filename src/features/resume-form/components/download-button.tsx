import { DownloadIcon } from "lucide-react";

import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";

export function DownloadButton({
  form,
  settings,
  variant,
  compact = false,
}: {
  form: ResumeForm;
  settings: Settings;
  variant?: "default" | "outline";
  compact?: boolean;
}) {
  const pdf = useExportPdf(form, settings);
  const icon = <StatusIcon status={pdf.status} icon={<DownloadIcon />} />;

  return (
    <>
      {compact ? (
        <IconTooltip label={m.export_pdf_button()}>
          <Button
            variant={variant}
            size="icon"
            aria-busy={pdf.status === "busy"}
            onClick={() => void pdf.exportPdf()}
          >
            {icon}
          </Button>
        </IconTooltip>
      ) : (
        <Button
          data-slot="download-pdf"
          variant={variant}
          className="shrink-0"
          aria-busy={pdf.status === "busy"}
          onClick={() => void pdf.exportPdf()}
        >
          {icon}
          {m.export_pdf_button()}
        </Button>
      )}
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
