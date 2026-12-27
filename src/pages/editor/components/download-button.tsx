import { DownloadIcon } from "lucide-react";

import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { WIDE_BAR_QUERY } from "#/pages/editor/constants";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function DownloadButton({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const pdf = useExportPdf(form, settings);
  const icon = <StatusIcon status={pdf.status} icon={<DownloadIcon />} />;

  return (
    <>
      {compact ? (
        <IconTooltip label={m.export_pdf_button()}>
          <Button
            variant="outline"
            size="icon"
            aria-busy={pdf.status === "busy"}
            onClick={() => void pdf.exportPdf()}
          >
            {icon}
          </Button>
        </IconTooltip>
      ) : (
        <Button
          variant="outline"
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
