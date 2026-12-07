import { isShownSection } from "#/features/design/section-settings";
import {
  CV_SECTION_IDS,
  OPTIONAL_SECTION_IDS,
} from "#/features/resume/constants";
import type {
  CvSectionId,
  OptionalSectionId,
} from "#/features/resume/constants";
import { cvSectionOf } from "#/features/resume/optional-section-ids";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

export const FORM_STEPS = [
  "personal",
  "summary",
  "skills",
  "languages",
  "work",
  "projects",
  "education",
  "certificates",
  "add",
  "finish",
] as const;

export type StepId = (typeof FORM_STEPS)[number];

export const DEFAULT_STEP: StepId = "personal";
export const ADD_SECTION_STEP = "add" satisfies StepId;
export const FINISH_STEP = "finish" satisfies StepId;
export type SectionStepId = Exclude<
  StepId,
  typeof ADD_SECTION_STEP | typeof FINISH_STEP
>;

export const STEP_TEXT = {
  personal: { title: m.form_personal_title, intro: m.form_personal_intro },
  summary: { title: m.form_summary_title, intro: m.form_summary_intro },
  skills: { title: m.form_skills_title, intro: m.form_skills_intro },
  languages: { title: m.form_languages_title, intro: m.form_languages_intro },
  work: { title: m.form_work_title, intro: m.form_work_intro },
  projects: { title: m.form_projects_title, intro: m.form_projects_intro },
  education: { title: m.form_education_title, intro: m.form_education_intro },
  certificates: {
    title: m.form_certificates_title,
    intro: m.form_certificates_intro,
  },
  add: { title: m.form_add_title, intro: m.form_add_intro },
  finish: { title: m.form_finish_title, intro: m.form_finish_intro },
} as const satisfies Record<
  StepId,
  { title: () => string; intro: () => string }
>;

const SECTION_STEPS = {
  summary: "summary",
  skills: "skills",
  experience: "work",
  projects: "projects",
  education: "education",
  certificates: "certificates",
} as const satisfies Record<CvSectionId, StepId>;

export function stepCvSection(step: StepId): CvSectionId | undefined {
  return CV_SECTION_IDS.find((section) => SECTION_STEPS[section] === step);
}

const LANGUAGES_STEP = "languages" satisfies OptionalSectionId;

export function isOptionalStep(step: StepId): step is OptionalSectionId {
  return OPTIONAL_SECTION_IDS.some((id) => id === step);
}

export function shownSteps(
  settings: Pick<Settings, "sections" | "addedSections">,
): StepId[] {
  const { sections, addedSections } = settings;
  const steps: StepId[] = [DEFAULT_STEP];
  const languagesAt = addedSections.indexOf(LANGUAGES_STEP);
  const addedAfterLanguages = (id: CvSectionId) =>
    addedSections.findIndex((added) => cvSectionOf(added) === id) > languagesAt;
  let languagesPending = languagesAt !== -1;
  for (const { id } of sections) {
    if (!isShownSection(id, addedSections)) {
      continue;
    }
    if (languagesPending && addedAfterLanguages(id)) {
      steps.push(LANGUAGES_STEP);
      languagesPending = false;
    }
    steps.push(SECTION_STEPS[id]);
  }
  if (languagesPending) {
    steps.push(LANGUAGES_STEP);
  }
  if (OPTIONAL_SECTION_IDS.some((id) => !addedSections.includes(id))) {
    steps.push(ADD_SECTION_STEP);
  }
  steps.push(FINISH_STEP);
  return steps;
}
