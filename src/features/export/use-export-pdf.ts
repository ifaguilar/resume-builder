import { use, useState } from "react";

import { PDF_MIME_TYPE } from "#/features/export/constants";
import { downloadFile } from "#/features/export/download";
import { pdfFileName } from "#/features/export/file-name";
import { cvLanguage, documentWord } from "#/features/languages/cv-language";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { renderPdf } from "#/features/templates/render-pdf";
import { m } from "#/paraglide/messages.js";
import { AnnounceContext } from "#/shared/components/announce-context";
import type { Notice } from "#/shared/components/notice-dialog";
import type { ActionStatus } from "#/shared/components/status-icon";
import { useFeedback } from "#/shared/lib/use-feedback";

export type PdfExport = {
  exportPdf: () => Promise<void>;
  status: ActionStatus;
  notice: Notice | null;
  clearNotice: () => void;
};

export function useExportPdf(form: ResumeForm, settings: Settings): PdfExport {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const done = useFeedback();
  const announce = use(AnnounceContext);

  async function exportPdf() {
    if (busy) {
      return;
    }
    setBusy(true);
    const resume = form.state.values;
    try {
      const blob = new Blob([await renderPdf(resume, settings)], {
        type: PDF_MIME_TYPE,
      });
      downloadFile(
        blob,
        pdfFileName(
          resume.basics?.name,
          documentWord(cvLanguage(resume), settings.pageSize),
        ),
      );
      done.show();
      announce(m.export_pdf_done());
    } catch {
      setNotice({
        title: m.export_pdf_error_title(),
        message: m.export_pdf_error_message(),
      });
    } finally {
      setBusy(false);
    }
  }

  return {
    exportPdf,
    status: busy ? "busy" : done.shown ? "done" : "idle",
    notice,
    clearNotice: () => setNotice(null),
  };
}
