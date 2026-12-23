import type { EditorView } from "#/features/editor/constants";
import type { StepId } from "#/features/resume-form/steps";

export const TOUR_STEP_IDS = [
  "edit",
  "score",
  "preview",
  "customize",
  "finish",
] as const;
export type TourStepId = (typeof TOUR_STEP_IDS)[number];

export type TourStep = {
  id: TourStepId;
  view: EditorView;
  step: StepId;
  side: "top" | "right" | "bottom" | "left";
  target: string;
  alsoLit?: string;
  popoverInside?: boolean;
};

const HEADLINE = '[data-field="basics.label"]';
const COMPLETENESS = '[data-slot="completeness"]';
const PREVIEW = '[data-slot="preview"]';
const TEMPLATE = '[data-slot="template"]';
const DOWNLOADS = '[data-step-section="finish"] ul';

const EDIT: TourStep = {
  id: "edit",
  view: "edit",
  step: "personal",
  side: "bottom",
  target: HEADLINE,
};
const SCORE: TourStep = {
  id: "score",
  view: "edit",
  step: "personal",
  side: "bottom",
  target: COMPLETENESS,
};
const FINISH: TourStep = {
  id: "finish",
  view: "edit",
  step: "finish",
  side: "bottom",
  target: DOWNLOADS,
};

const DESKTOP_STEPS: readonly TourStep[] = [
  { ...EDIT, alsoLit: PREVIEW },
  SCORE,
  {
    id: "preview",
    view: "edit",
    step: "personal",
    side: "left",
    target: PREVIEW,
  },
  {
    id: "customize",
    view: "customize",
    step: "personal",
    side: "right",
    target: TEMPLATE,
  },
  FINISH,
];

const PHONE_STEPS: readonly TourStep[] = [
  EDIT,
  SCORE,
  {
    id: "preview",
    view: "preview",
    step: "personal",
    side: "top",
    target: PREVIEW,
    popoverInside: true,
  },
  {
    id: "customize",
    view: "customize",
    step: "personal",
    side: "top",
    target: TEMPLATE,
  },
  FINISH,
];

export function tourSteps(desktop: boolean): readonly TourStep[] {
  return desktop ? DESKTOP_STEPS : PHONE_STEPS;
}
