import { createRouter as createTanStackRouter } from "@tanstack/react-router";

import { ErrorPage } from "#/features/app-errors/components/error-page";
import { NotFoundPage } from "#/features/app-errors/components/not-found-page";
import { routeTree } from "#/routeTree.gen";

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: ErrorPage,
    defaultNotFoundComponent: NotFoundPage,
  });

  return router;
}
