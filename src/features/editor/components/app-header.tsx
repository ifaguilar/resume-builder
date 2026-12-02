import { SaveStatusIndicator } from "#/features/editor/components/save-status";
import { APP_NAME } from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { ExportJsonButton } from "#/features/export/components/export-json-button";
import { ExportPdfButton } from "#/features/export/components/export-pdf-button";
import { useExportPdf } from "#/features/export/use-export-pdf";
import { ImportJsonButton } from "#/features/import/components/import-json-button";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { LiveAnnouncer } from "#/shared/components/live-announcer";
import { ButtonGroup } from "#/shared/components/ui/button-group";

// Rendered inside the header's LiveAnnouncer, so the hook announces there.
function PdfButton({
  form,
  settings,
}: {
  form: ResumeForm;
  settings: Settings;
}) {
  return <ExportPdfButton pdf={useExportPdf(form, settings)} />;
}

export function AppHeader({
  form,
  settings,
  imported,
  onImport,
  saveStatus,
}: {
  form: ResumeForm;
  settings: Settings;
  imported: boolean;
  saveStatus: SaveStatus;
  onImport: (draft: Draft) => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4">
      <div className="flex min-w-0 items-center gap-4">
        <h1 className="shrink-0 text-base font-semibold">{APP_NAME}</h1>
        <SaveStatusIndicator status={saveStatus} />
      </div>
      <LiveAnnouncer>
        <div className="flex shrink-0 items-center gap-2">
          <ButtonGroup>
            <ImportJsonButton
              form={form}
              imported={imported}
              onImport={onImport}
            />
            <ExportJsonButton form={form} settings={settings} />
          </ButtonGroup>
          <PdfButton form={form} settings={settings} />
        </div>
      </LiveAnnouncer>
    </header>
  );
}
