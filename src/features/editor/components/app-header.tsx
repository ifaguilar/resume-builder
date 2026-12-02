import type { Replacement } from "#/features/editor/components/editor-page";
import { FileMenu } from "#/features/editor/components/file-menu";
import { SaveStatusIndicator } from "#/features/editor/components/save-status";
import { APP_NAME } from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import type { PdfExport } from "#/features/export/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { SettingsPopover } from "#/features/settings/components/settings-popover";
import type { Draft } from "#/features/storage/draft-format";

export function AppHeader({
  form,
  settings,
  pdf,
  saveStatus,
  replacement,
  onReplace,
}: {
  form: ResumeForm;
  settings: Settings;
  pdf: PdfExport;
  saveStatus: SaveStatus;
  replacement: Replacement | null;
  onReplace: (draft: Draft, replacement: Replacement) => void;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b px-4">
      <div className="flex min-w-0 items-center gap-4">
        <h1 className="shrink-0 text-base font-semibold">{APP_NAME}</h1>
        <SaveStatusIndicator status={saveStatus} />
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <FileMenu
          form={form}
          settings={settings}
          pdf={pdf}
          replacement={replacement}
          onReplace={onReplace}
        />
        <SettingsPopover />
      </div>
    </header>
  );
}
