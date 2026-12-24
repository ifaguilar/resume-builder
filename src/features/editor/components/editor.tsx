import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { PaletteIcon } from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode, SetStateAction } from "react";

import { CustomizeDrawer } from "#/features/design/components/customize-drawer";
import { DesignPanel } from "#/features/design/components/design-panel";
import { AppHeader } from "#/features/editor/components/app-header";
import type { EditorDemo } from "#/features/editor/components/editor-page";
import { EditorPanes } from "#/features/editor/components/editor-panes";
import { FileMenu } from "#/features/editor/components/file-menu";
import { NewFileDialog } from "#/features/editor/components/new-file-dialog";
import { PhoneLayout } from "#/features/editor/components/phone-layout";
import { AI_SETUP_PATH, DESKTOP_QUERY } from "#/features/editor/constants";
import type { EditorView, Replacement } from "#/features/editor/constants";
import { useDraftAutosave } from "#/features/editor/use-draft-autosave";
import { PillButton } from "#/features/pdf-preview/components/pill-button";
import { PreviewPanel } from "#/features/pdf-preview/components/preview-panel";
import { FormPanel } from "#/features/resume-form/components/form-panel";
import { withPresentSections } from "#/features/resume-form/optional-sections";
import { useResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage } from "#/features/storage/storage";
import { m } from "#/paraglide/messages.js";
import { MotionProvider } from "#/shared/components/motion-provider";
import { TooltipProvider } from "#/shared/components/ui/tooltip";
import { DEMO_PATH, EDITOR_PATH } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/_editor");

function NoAiKeySetting() {
  return null;
}

const AiKeySetting = lazy(async () => {
  try {
    const { AiKeySetting: Setting } =
      await import("#/features/ai/components/ai-key-setting");
    return { default: Setting };
  } catch {
    return { default: NoAiKeySetting };
  }
});

type EditorProps = {
  draft: Draft | undefined;
  storage: DraftStorage;
  demo: EditorDemo | undefined;
  page: ReactNode;
  onReplace: (draft: Draft, replacement: Replacement) => void;
};

function EditorLayout({ draft, storage, demo, page, onReplace }: EditorProps) {
  const form = useResumeForm(draft?.resume);
  const [settings, setSettings] = useState(() =>
    withPresentSections(draft?.settings ?? DEFAULT_SETTINGS, draft?.resume),
  );
  const autosave = useDraftAutosave(form, settings, storage);
  const { view, step } = editorRoute.useSearch();
  const navigate = useNavigate();
  const customize = view === "customize";
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const customizeButtonRef = useRef<HTMLButtonElement>(null);
  const newButtonRef = useRef<HTMLButtonElement>(null);
  const pageOpen = page !== undefined;
  const pageWasOpen = useRef(pageOpen);

  useEffect(() => {
    if (pageWasOpen.current && !pageOpen) {
      newButtonRef.current?.focus();
    }
    pageWasOpen.current = pageOpen;
  }, [pageOpen]);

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
      to: ".",
      search: (prev) => ({ ...prev, view: next }),
      replace: true,
    });
  }

  function openAiSetup() {
    void navigate({
      to: AI_SETUP_PATH,
      search: { view, step },
      state: { fromEditor: true },
      replace: pageOpen,
    });
  }

  const header = (
    <>
      {demo?.banner}
      <AppHeader
        newFile={
          <NewFileDialog
            form={form}
            settings={settings}
            sample={demo?.sample}
            homePath={demo ? DEMO_PATH : EDITOR_PATH}
            triggerRef={newButtonRef}
            onImportPdf={demo ? undefined : openAiSetup}
            onReplace={replace}
          />
        }
        fileMenu={
          <FileMenu
            form={form}
            settings={settings}
            saveStatus={autosave.status}
            onlyFailedSaves={demo !== undefined}
            onSettingsChange={changeSettings}
          />
        }
        extraSettings={
          demo ? null : (
            <Suspense>
              <AiKeySetting onSetUp={pageOpen ? undefined : openAiSetup} />
            </Suspense>
          )
        }
      />
    </>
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
        page={page}
        saveStatus={autosave.status}
        edit={formPanel}
        preview={
          <PreviewPanel
            form={form}
            settings={settings}
            drawerOpen={customize}
            actions={
              <PillButton
                ref={customizeButtonRef}
                size="sm"
                onClick={() => show("customize")}
              >
                <PaletteIcon data-icon="inline-start" />
                {m.editor_customize_button()}
              </PillButton>
            }
          />
        }
        drawer={
          <CustomizeDrawer
            open={customize && !pageOpen}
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
      {page}
      <div hidden={pageOpen} className="flex min-h-0 flex-1">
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
            form={form}
            settings={settings}
            actions={
              <PillButton
                size="sm"
                aria-pressed={customize}
                onClick={() => show(customize ? "edit" : "customize")}
              >
                <PaletteIcon data-icon="inline-start" />
                {m.editor_customize_button()}
              </PillButton>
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
