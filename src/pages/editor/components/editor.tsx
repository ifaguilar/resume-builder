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
import { PillButton } from "#/features/pdf-preview/components/pill-button";
import { PreviewPanel } from "#/features/pdf-preview/components/preview-panel";
import { FormPanel } from "#/features/resume-form/components/form-panel";
import { withPresentSections } from "#/features/resume-form/optional-sections";
import { useResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage } from "#/features/storage/draft-storage";
import { AppHeader } from "#/pages/editor/components/app-header";
import { DownloadButton } from "#/pages/editor/components/download-button";
import { EditorPanes } from "#/pages/editor/components/editor-panes";
import { FileMenu } from "#/pages/editor/components/file-menu";
import { NewFileDialog } from "#/pages/editor/components/new-file-dialog";
import { PhoneLayout } from "#/pages/editor/components/phone-layout";
import { DESKTOP_QUERY } from "#/pages/editor/constants";
import type { EditorView, Replacement } from "#/pages/editor/constants";
import type { EditorDemo } from "#/pages/editor/editor-demo";
import { useDraftAutosave } from "#/pages/editor/use-draft-autosave";
import { m } from "#/paraglide/messages.js";
import { MotionProvider } from "#/shared/components/motion-provider";
import { TooltipProvider } from "#/shared/components/ui/tooltip";
import {
  AI_SETUP_PATH,
  DEMO_PATH,
  EDITOR_PATH,
  IMPORT_PATH,
} from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/_editor");

function NoAiKeySetting() {
  return null;
}

const AiKeySetting = lazy(async () => {
  try {
    const { AiKeySetting: Setting } =
      await import("#/pages/editor/components/ai-key-setting");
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

  function openPage(to: typeof AI_SETUP_PATH | typeof IMPORT_PATH) {
    void navigate({
      to,
      search: { view, step },
      state: ({ fromEditor }) => ({ fromEditor: fromEditor || !pageOpen }),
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
            onImportPdf={demo ? undefined : () => openPage(IMPORT_PATH)}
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
              <AiKeySetting
                onSetUp={pageOpen ? undefined : () => openPage(AI_SETUP_PATH)}
              />
            </Suspense>
          )
        }
        download={
          pageOpen ? null : <DownloadButton form={form} settings={settings} />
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

  const panes = desktop ? (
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
  ) : (
    <PhoneLayout
      view={view}
      onShow={show}
      hidden={pageOpen}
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

  return (
    <div className="flex h-dvh flex-col">
      {header}
      {page}
      {panes}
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
