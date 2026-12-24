import { createFileRoute } from "@tanstack/react-router";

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
  return <EditorPage draft={Route.useLoaderData()} storage={storage} />;
}
