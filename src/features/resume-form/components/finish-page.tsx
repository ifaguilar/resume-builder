import { useSelector } from "@tanstack/react-form";
import { DownloadIcon, FileBracesIcon, FileTextIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";

import { JSON_EXTENSION, PDF_EXTENSION } from "#/features/export/constants";
import { downloadName } from "#/features/export/file-name";
import { useExportJson } from "#/features/resume-form/use-export-json";
import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import type { ActionStatus } from "#/shared/components/status-icon";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";

function ExportCard({
  icon: Icon,
  title,
  description,
  fileName,
  status,
  onExport,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  fileName: string;
  status: ActionStatus;
  onExport: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const fileNameId = useId();

  return (
    <Item
      variant="outline"
      size="sm"
      render={
        <button
          type="button"
          aria-labelledby={titleId}
          aria-describedby={`${descriptionId} ${fileNameId}`}
          aria-busy={status === "busy"}
          onClick={onExport}
        />
      }
      className="text-left hover:bg-muted/50"
    >
      <ItemMedia className="size-10 rounded-lg bg-muted text-foreground">
        <Icon aria-hidden className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId}>{title}</ItemTitle>
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description}
        </ItemDescription>
        <span
          id={fileNameId}
          className="text-xs break-all text-muted-foreground"
        >
          {fileName}
        </span>
      </ItemContent>
      <ItemActions>
        <span className="flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors **:size-4 group-hover/item:border-primary group-hover/item:bg-primary group-hover/item:text-primary-foreground">
          <StatusIcon status={status} icon={<DownloadIcon />} />
        </span>
      </ItemActions>
    </Item>
  );
}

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
          <ExportCard
            icon={FileTextIcon}
            title={m.export_pdf_button()}
            description={m.form_finish_pdf_description()}
            fileName={pdfName}
            status={pdf.status}
            onExport={() => void pdf.exportPdf()}
          />
        </li>
        <li>
          <ExportCard
            icon={FileBracesIcon}
            title={m.export_json_button()}
            description={m.form_finish_json_description()}
            fileName={jsonName}
            status="idle"
            onExport={exportJson}
          />
        </li>
      </ul>
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
