import { getRouteApi } from "@tanstack/react-router";
import { PaletteIcon } from "lucide-react";
import { useState } from "react";

import { DesignPanel } from "#/features/design/components/design-panel";
import { AppHeader } from "#/features/editor/components/app-header";
import type { Replacement } from "#/features/editor/components/editor-page";
import { EditorPanes } from "#/features/editor/components/editor-panes";
import type { EditorView } from "#/features/editor/constants";
import { useDraftAutosave } from "#/features/editor/use-draft-autosave";
import { ExportPdfButton } from "#/features/export/components/export-pdf-button";
import { useExportPdf } from "#/features/export/use-export-pdf";
import { PreviewPanel } from "#/features/pdf-preview/components/preview-panel";
import { usePreviewResume } from "#/features/pdf-preview/use-preview-resume";
import { FormPanel } from "#/features/resume-form/components/form-panel";
import { withPresentSections } from "#/features/resume-form/optional-sections";
import { useResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { LiveAnnouncer } from "#/shared/components/live-announcer";
import { MotionProvider } from "#/shared/components/motion-provider";
import { Button } from "#/shared/components/ui/button";
import { TooltipProvider } from "#/shared/components/ui/tooltip";

const editorRoute = getRouteApi("/");

type EditorProps = {
  draft: Draft | undefined;
  replacement: Replacement | null;
  onReplace: (draft: Draft, replacement: Replacement) => void;
};

// Inside the editor's LiveAnnouncer, so the export hooks announce there.
function EditorLayout({ draft, replacement, onReplace }: EditorProps) {
  const form = useResumeForm(draft?.resume);
  const [settings, setSettings] = useState(() =>
    withPresentSections(draft?.settings ?? DEFAULT_SETTINGS, draft?.resume),
  );
  const saveStatus = useDraftAutosave(form, settings);
  const previewResume = usePreviewResume(form);
  const pdf = useExportPdf(form, settings);
  const { view } = editorRoute.useSearch();
  const navigate = editorRoute.useNavigate();
  const customize = view === "customize";

  function show(next: EditorView) {
    void navigate({
      search: (prev) => ({ ...prev, view: next }),
      replace: true,
    });
  }

  return (
    <div className="flex h-dvh flex-col">
      <AppHeader
        form={form}
        settings={settings}
        pdf={pdf}
        saveStatus={saveStatus}
        replacement={replacement}
        onReplace={onReplace}
      />
      <div className="flex min-h-0 flex-1">
        <div className="w-1/2 max-w-3xl shrink-0 border-r">
          <EditorPanes
            customize={customize}
            onBack={() => show("edit")}
            edit={
              <FormPanel
                form={form}
                settings={settings}
                onSettingsChange={setSettings}
              />
            }
            design={
              <DesignPanel
                form={form}
                settings={settings}
                onSettingsChange={setSettings}
              />
            }
          />
        </div>
        <div className="min-w-0 flex-1">
          <PreviewPanel
            resume={previewResume}
            settings={settings}
            actions={
              <>
                <Button
                  variant={customize ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={customize}
                  onClick={() => show(customize ? "edit" : "customize")}
                >
                  <PaletteIcon data-icon="inline-start" />
                  {m.editor_customize_button()}
                </Button>
                <ExportPdfButton pdf={pdf} />
              </>
            }
          />
        </div>
      </div>
    </div>
  );
}

export function Editor(props: EditorProps) {
  return (
    <MotionProvider>
      <TooltipProvider>
        <LiveAnnouncer>
          <EditorLayout {...props} />
        </LiveAnnouncer>
      </TooltipProvider>
    </MotionProvider>
  );
}
