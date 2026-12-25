import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { applyEditorLanguage } from "#/features/languages/ui-language";
import { DEFAULT_STEP, FORM_STEPS } from "#/features/resume-form/steps";
import { DEFAULT_EDITOR_VIEW, EDITOR_VIEWS } from "#/pages/editor/constants";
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
  beforeLoad: applyEditorLanguage,
});
