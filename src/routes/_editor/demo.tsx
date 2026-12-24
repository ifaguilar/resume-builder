import { createFileRoute } from "@tanstack/react-router";

import { DemoErrorPage } from "#/features/demo/components/demo-error-page";
import { DemoPage } from "#/features/demo/components/demo-page";
import { demoStorage } from "#/features/demo/demo-storage";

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
