import type { StepId } from "#/features/resume-form/steps";
import type { EditorView } from "#/pages/editor/constants";

export const TOUR_STEP_IDS = [
  "edit",
  "sections",
  "preview",
  "design",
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
const SECTION_MENU = '[data-slot="section-menu"]';
const PREVIEW = '[data-slot="preview"]';
const TEMPLATE = '[data-slot="template"]';
const DOWNLOAD = 'nav [data-slot="download-pdf"]';

const EDIT: TourStep = {
  id: "edit",
  view: "edit",
  step: "personal",
  side: "bottom",
  target: HEADLINE,
};
const SECTIONS: TourStep = {
  id: "sections",
  view: "edit",
  step: "personal",
  side: "bottom",
  target: SECTION_MENU,
};
const FINISH: TourStep = {
  id: "finish",
  view: "edit",
  step: "finish",
  side: "top",
  target: DOWNLOAD,
};

const DESKTOP_STEPS: readonly TourStep[] = [
  { ...EDIT, alsoLit: PREVIEW },
  SECTIONS,
  {
    id: "preview",
    view: "edit",
    step: "personal",
    side: "left",
    target: PREVIEW,
  },
  {
    id: "design",
    view: "design",
    step: "personal",
    side: "right",
    target: TEMPLATE,
  },
  FINISH,
];

const PHONE_STEPS: readonly TourStep[] = [
  EDIT,
  SECTIONS,
  {
    id: "preview",
    view: "preview",
    step: "personal",
    side: "top",
    target: PREVIEW,
    popoverInside: true,
  },
  {
    id: "design",
    view: "design",
    step: "personal",
    side: "top",
    target: TEMPLATE,
  },
  FINISH,
];

export function tourSteps(desktop: boolean): readonly TourStep[] {
  return desktop ? DESKTOP_STEPS : PHONE_STEPS;
}
