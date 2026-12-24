import { createFileRoute } from "@tanstack/react-router";

import { AiSetupPage } from "#/features/ai/components/ai-setup-page";

export const Route = createFileRoute("/_editor/editor/ai")({
  component: AiSetupPage,
});
