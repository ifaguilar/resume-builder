import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { DEFAULT_EDITOR_VIEW, EDITOR_VIEWS } from "#/features/editor/constants";
import { applyUiLanguage } from "#/features/languages/ui-language";
import { DEFAULT_STEP, FORM_STEPS } from "#/features/resume-form/steps";
import { oneOf } from "#/shared/lib/one-of";

export const Route = createFileRoute("/_editor")({
  validateSearch: (search: Record<string, unknown>) => ({
    view: oneOf(EDITOR_VIEWS, search.view, DEFAULT_EDITOR_VIEW),
    step: oneOf(FORM_STEPS, search.step, DEFAULT_STEP),
  }),
  search: {
    middlewares: [
      stripSearchParams({ view: DEFAULT_EDITOR_VIEW, step: DEFAULT_STEP }),
    ],
  },
  beforeLoad: applyUiLanguage,
});
