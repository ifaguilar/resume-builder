import { createFileRoute } from "@tanstack/react-router";

import { ImportPage } from "#/features/ai-import/components/import-page";

export const Route = createFileRoute("/_editor/editor/import")({
  component: ImportPage,
});
