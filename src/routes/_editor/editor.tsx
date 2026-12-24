import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from "@tanstack/react-router";

import { storage } from "#/features/storage/storage";
import { EditorPage } from "#/pages/editor/components/editor-page";

export const Route = createFileRoute("/_editor/editor")({
  shouldReload: false,
  gcTime: 0,
  codeSplitGroupings: [["loader", "component"]],
  loader: () => storage.loadDraft(),
  component: EditorRoute,
});

function EditorRoute() {
  const pageOpen = useChildMatches().length > 0;
  return (
    <EditorPage
      draft={Route.useLoaderData()}
      storage={storage}
      page={pageOpen ? <Outlet /> : undefined}
    />
  );
}
