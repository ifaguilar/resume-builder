import {
  Outlet,
  createFileRoute,
  useChildMatches,
} from "@tanstack/react-router";

import { EditorPage } from "#/features/editor/components/editor-page";
import { storage } from "#/features/storage/storage";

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
