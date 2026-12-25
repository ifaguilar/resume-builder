import { useSelector } from "@tanstack/react-form";
import { DownloadIcon, FileBracesIcon, FileTextIcon } from "lucide-react";

import { JSON_EXTENSION, PDF_EXTENSION } from "#/features/export/constants";
import { downloadName } from "#/features/export/file-name";
import { useExportJson } from "#/features/resume-form/use-export-json";
import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";

export function FinishPage({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  const pdf = useExportPdf(form, settings);
  const { exportJson } = useExportJson(form, settings);
  const pdfName = useSelector(form.store, (state) =>
    downloadName(state.values, settings, PDF_EXTENSION),
  );
  const jsonName = useSelector(form.store, (state) =>
    downloadName(state.values, settings, JSON_EXTENSION),
  );

  return (
    <>
      <ul className="flex flex-col gap-2">
        <li>
          <ActionCard
            icon={FileTextIcon}
            title={m.export_pdf_button()}
            description={m.form_finish_pdf_description()}
            note={pdfName}
            actionIcon={
              <StatusIcon status={pdf.status} icon={<DownloadIcon />} />
            }
            busy={pdf.status === "busy"}
            onClick={() => void pdf.exportPdf()}
          />
        </li>
        <li>
          <ActionCard
            icon={FileBracesIcon}
            title={m.export_json_button()}
            description={m.form_finish_json_description()}
            note={jsonName}
            actionIcon={<StatusIcon status="idle" icon={<DownloadIcon />} />}
            onClick={exportJson}
          />
        </li>
      </ul>
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
