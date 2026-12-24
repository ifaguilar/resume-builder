import { createFileRoute } from "@tanstack/react-router";

import { applyUiLanguage } from "#/features/languages/ui-language";
import { LandingPage } from "#/pages/landing/components/landing-page";

export const Route = createFileRoute("/")({
  beforeLoad: applyUiLanguage,
  component: LandingPage,
});
