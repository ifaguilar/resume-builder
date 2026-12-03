import { FileDown } from "lucide-react";

import type { PdfExport } from "#/features/export/use-export-pdf";
import { m } from "#/paraglide/messages.js";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";

export function ExportPdfButton({ pdf }: { pdf: PdfExport }) {
  const busy = pdf.status === "busy";

  return (
    <>
      {/* aria-disabled, not disabled: Base UI's disabled drops focus. */}
      <Button
        size="sm"
        aria-disabled={busy}
        aria-busy={busy}
        onClick={() => void pdf.exportPdf()}
      >
        <StatusIcon status={pdf.status} icon={<FileDown />} />
        {m.export_pdf_button()}
      </Button>
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
