import { createFileRoute } from "@tanstack/react-router";

import { DemoPage } from "#/features/demo/components/demo-page";
import { DemoErrorPage } from "#/pages/demo/components/demo-error-page";
import { demoStorage } from "#/pages/demo/demo-storage";

export const Route = createFileRoute("/_editor/demo")({
  shouldReload: false,
  gcTime: 0,
  codeSplitGroupings: [["loader", "component"]],
  loader: () => demoStorage.loadDraft(),
  component: DemoRoute,
  errorComponent: DemoErrorPage,
});

function DemoRoute() {
  return <DemoPage draft={Route.useLoaderData()} />;
}
