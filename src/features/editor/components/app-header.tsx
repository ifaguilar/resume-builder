import type { ReactNode } from "react";

import type { Replacement } from "#/features/editor/components/editor-page";
import { FileMenu } from "#/features/editor/components/file-menu";
import { SaveStatusIndicator } from "#/features/editor/components/save-status";
import {
  APP_MARK,
  APP_NAME,
  WIDE_BAR_QUERY,
} from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import type { PdfExport } from "#/features/export/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { SettingsPopover } from "#/features/settings/components/settings-popover";
import type { Draft } from "#/features/storage/draft-format";
import { useMediaQuery } from "#/shared/lib/use-media-query";

export function AppHeader({
  form,
  settings,
  pdf,
  saveStatus,
  replacement,
  onReplace,
  tabs,
}: {
  form: ResumeForm;
  settings: Settings;
  pdf: PdfExport;
  saveStatus: SaveStatus;
  replacement: Replacement | null;
  onReplace: (draft: Draft, replacement: Replacement) => void;
  tabs?: ReactNode;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3 sm:gap-4 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        {compact ? (
          <>
            <span
              aria-hidden
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
            >
              {APP_MARK}
            </span>
            <h1 className="sr-only">{APP_NAME}</h1>
          </>
        ) : (
          <h1 className="shrink-0 text-base font-semibold">{APP_NAME}</h1>
        )}
        {tabs}
        <SaveStatusIndicator status={saveStatus} compact={compact} />
      </div>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <FileMenu
          form={form}
          settings={settings}
          pdf={pdf}
          replacement={replacement}
          onReplace={onReplace}
          compact={compact}
        />
        <SettingsPopover compact={compact} />
      </div>
    </header>
  );
}
