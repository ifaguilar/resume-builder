import { createFileRoute } from "@tanstack/react-router";

import { LandingPage } from "#/features/landing/components/landing-page";
import { applyUiLanguage } from "#/features/languages/ui-language";

export const Route = createFileRoute("/")({
  beforeLoad: applyUiLanguage,
  component: LandingPage,
});
