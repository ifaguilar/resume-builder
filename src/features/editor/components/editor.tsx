import { getRouteApi } from "@tanstack/react-router";
import { PaletteIcon } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { SetStateAction } from "react";

import { CustomizeDrawer } from "#/features/design/components/customize-drawer";
import { DesignPanel } from "#/features/design/components/design-panel";
import { AppHeader } from "#/features/editor/components/app-header";
import { EditorPanes } from "#/features/editor/components/editor-panes";
import { FileMenu } from "#/features/editor/components/file-menu";
import { PhoneLayout } from "#/features/editor/components/phone-layout";
import { DESKTOP_QUERY } from "#/features/editor/constants";
import type { EditorView, Replacement } from "#/features/editor/constants";
import { useDraftAutosave } from "#/features/editor/use-draft-autosave";
import { PreviewPanel } from "#/features/pdf-preview/components/preview-panel";
import { usePreviewResume } from "#/features/pdf-preview/use-preview-resume";
import { FormPanel } from "#/features/resume-form/components/form-panel";
import { withPresentSections } from "#/features/resume-form/optional-sections";
import { useResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { MotionProvider } from "#/shared/components/motion-provider";
import { Button } from "#/shared/components/ui/button";
import { TooltipProvider } from "#/shared/components/ui/tooltip";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/");

type EditorProps = {
  draft: Draft | undefined;
  onReplace: (draft: Draft, replacement: Replacement) => void;
};

function EditorLayout({ draft, onReplace }: EditorProps) {
  const form = useResumeForm(draft?.resume);
  const [settings, setSettings] = useState(() =>
    withPresentSections(draft?.settings ?? DEFAULT_SETTINGS, draft?.resume),
  );
  const autosave = useDraftAutosave(form, settings);
  const previewResume = usePreviewResume(form);
  const { view } = editorRoute.useSearch();
  const navigate = editorRoute.useNavigate();
  const customize = view === "customize";
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const customizeButtonRef = useRef<HTMLButtonElement>(null);

  function replace(next: Draft, replacement: Replacement) {
    autosave.cancel();
    onReplace(next, replacement);
  }

  const saveSettings = autosave.changeSettings;
  const changeSettings = useCallback(
    (action: SetStateAction<Settings>) => setSettings(saveSettings(action)),
    [saveSettings],
  );

  function show(next: EditorView) {
    void navigate({
      search: (prev) => ({ ...prev, view: next }),
      replace: true,
    });
  }

  const header = (
    <AppHeader
      saveStatus={autosave.status}
      fileMenu={
        <FileMenu form={form} settings={settings} onReplace={replace} />
      }
    />
  );
  const formPanel = (
    <FormPanel
      form={form}
      settings={settings}
      onSettingsChange={changeSettings}
    />
  );
  const designPanel = (
    <DesignPanel
      form={form}
      settings={settings}
      onSettingsChange={changeSettings}
    />
  );

  if (!desktop) {
    return (
      <PhoneLayout
        view={view}
        onShow={show}
        header={header}
        saveStatus={autosave.status}
        edit={formPanel}
        preview={
          <PreviewPanel
            resume={previewResume}
            settings={settings}
            drawerOpen={customize}
            actions={
              <Button
                ref={customizeButtonRef}
                variant="ghost"
                size="sm"
                onClick={() => show("customize")}
              >
                <PaletteIcon data-icon="inline-start" />
                {m.editor_customize_button()}
              </Button>
            }
          />
        }
        drawer={
          <CustomizeDrawer
            open={customize}
            onClose={() => show("preview")}
            returnFocus={customizeButtonRef}
          >
            {designPanel}
          </CustomizeDrawer>
        }
      />
    );
  }

  return (
    <div className="flex h-dvh flex-col">
      {header}
      <div className="flex min-h-0 flex-1">
        <div className="w-1/2 max-w-3xl shrink-0 border-r">
          <EditorPanes
            customize={customize}
            onBack={() => show("edit")}
            edit={formPanel}
            design={designPanel}
          />
        </div>
        <div className="min-w-0 flex-1">
          <PreviewPanel
            resume={previewResume}
            settings={settings}
            actions={
              <Button
                variant={customize ? "secondary" : "ghost"}
                size="sm"
                aria-pressed={customize}
                onClick={() => show(customize ? "edit" : "customize")}
              >
                <PaletteIcon data-icon="inline-start" />
                {m.editor_customize_button()}
              </Button>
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
        <EditorLayout {...props} />
      </TooltipProvider>
    </MotionProvider>
  );
}
