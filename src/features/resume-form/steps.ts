import type { CvSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";

// The order is fixed, whatever order the CV draws its sections in.
export const FORM_STEPS = [
  "personal",
  "summary",
  "skills",
  "languages",
  "work",
  "projects",
  "education",
] as const;

export type StepId = (typeof FORM_STEPS)[number];

export const DEFAULT_STEP: StepId = "personal";

export const STEP_TEXT = {
  personal: { title: m.form_personal_title, intro: m.form_personal_intro },
  summary: { title: m.form_summary_title, intro: m.form_summary_intro },
  skills: { title: m.form_skills_title, intro: m.form_skills_intro },
  languages: { title: m.form_languages_title, intro: m.form_languages_intro },
  work: { title: m.form_work_title, intro: m.form_work_intro },
  projects: { title: m.form_projects_title, intro: m.form_projects_intro },
  education: { title: m.form_education_title, intro: m.form_education_intro },
} as const satisfies Record<
  StepId,
  { title: () => string; intro: () => string }
>;

// Steps that draw a CV section show its heading and can rename it.
export const STEP_CV_SECTIONS: Partial<Record<StepId, CvSectionId>> = {
  summary: "summary",
  skills: "skills",
  work: "experience",
  projects: "projects",
  education: "education",
};

export function isStep(value: unknown): value is StepId {
  return FORM_STEPS.some((step) => step === value);
}
