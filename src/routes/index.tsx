import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { EditorPage } from "#/features/editor/components/editor-page";
import { DEFAULT_EDITOR_TAB, EDITOR_TABS } from "#/features/editor/constants";
import { applyUiLanguage } from "#/features/languages/ui-language";
import { DEFAULT_STEP, FORM_STEPS } from "#/features/resume-form/steps";
import { storage } from "#/features/storage/storage";

const editorSearchSchema = z.object({
  tab: z.enum(EDITOR_TABS).catch(DEFAULT_EDITOR_TAB),
  step: z.enum(FORM_STEPS).catch(DEFAULT_STEP),
});

export const Route = createFileRoute("/")({
  // The draft lives in the browser, so the editor renders there, starting
  // from the draft instead of swapping it in after an empty server render.
  ssr: false,
  validateSearch: editorSearchSchema,
  search: {
    middlewares: [
      stripSearchParams({ tab: DEFAULT_EDITOR_TAB, step: DEFAULT_STEP }),
    ],
  },
  // The editor owns the draft after the first load, so a tab or step change
  // must not read it again.
  shouldReload: false,
  beforeLoad: applyUiLanguage,
  loader: () => storage.loadDraft(),
  component: EditorRoute,
});

function EditorRoute() {
  return <EditorPage draft={Route.useLoaderData()} />;
}
