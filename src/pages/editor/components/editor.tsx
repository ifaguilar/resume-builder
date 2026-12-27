import { getRouteApi, useNavigate } from "@tanstack/react-router";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode, SetStateAction } from "react";

import { DesignPanel } from "#/features/design/components/design-panel";
import { PreviewPanel } from "#/features/pdf-preview/components/preview-panel";
import { DownloadButton } from "#/features/resume-form/components/download-button";
import { FormPanel } from "#/features/resume-form/components/form-panel";
import { withPresentSections } from "#/features/resume-form/optional-sections";
import { useResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import type { DraftStorage } from "#/features/storage/draft-storage";
import { AppHeader } from "#/pages/editor/components/app-header";
import { FileMenu } from "#/pages/editor/components/file-menu";
import { NewFileDialog } from "#/pages/editor/components/new-file-dialog";
import { SaveFailedStrip } from "#/pages/editor/components/save-status";
import { Workspace } from "#/pages/editor/components/workspace";
import { WIDE_BAR_QUERY } from "#/pages/editor/constants";
import type { EditorView, Replacement } from "#/pages/editor/constants";
import type { EditorDemo } from "#/pages/editor/editor-demo";
import { useDraftAutosave } from "#/pages/editor/use-draft-autosave";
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

function NoAiKeyItem() {
  return null;
}

const AiKeyItem = lazy(async () => {
  try {
    const { AiKeyItem: Item } =
      await import("#/pages/editor/components/ai-key-item");
    return { default: Item };
  } catch {
    return { default: NoAiKeyItem };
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
  const newButtonRef = useRef<HTMLButtonElement>(null);
  const designTitleRef = useRef<HTMLHeadingElement>(null);
  const designWanted = useRef(false);
  const pageOpen = page !== undefined;
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const pageWasOpen = useRef(pageOpen);

  useEffect(() => {
    if (pageWasOpen.current && !pageOpen) {
      newButtonRef.current?.focus();
    }
    pageWasOpen.current = pageOpen;
  }, [pageOpen]);

  useEffect(() => {
    if (view === "design" && designWanted.current) {
      designTitleRef.current?.focus();
    }
    designWanted.current = false;
  }, [view]);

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

  function openDesign() {
    designWanted.current = true;
    show("design");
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
              <AiKeyItem
                onSetUp={pageOpen ? undefined : () => openPage(AI_SETUP_PATH)}
              />
            </Suspense>
          )
        }
        download={
          pageOpen ? null : (
            <DownloadButton
              form={form}
              settings={settings}
              variant="outline"
              compact={compact}
            />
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
      onOpenDesign={openDesign}
    />
  );
  const designPanel = (
    <DesignPanel
      form={form}
      settings={settings}
      onSettingsChange={changeSettings}
    />
  );

  const panes = (
    <Workspace
      view={view}
      onShow={show}
      hidden={pageOpen}
      notice={<SaveFailedStrip store={autosave.status} />}
      designTitleRef={designTitleRef}
      edit={formPanel}
      design={designPanel}
      preview={<PreviewPanel form={form} settings={settings} />}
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
