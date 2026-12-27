import type {
  CompletenessItem,
  CompletenessKind,
} from "#/features/resume-form/completeness";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";

export type MissingSection = {
  step: SectionStepId;
  first: CompletenessItem;
  kinds: CompletenessKind[];
};

const MISSING_TEXT = {
  name: m.form_missing_name,
  headline: m.form_missing_headline,
  email: m.form_missing_email,
  phone: m.form_missing_phone,
  location: m.form_missing_location,
  summary: m.form_missing_summary,
  skill: m.form_missing_skill,
  job: m.form_missing_job,
  position: m.form_missing_position,
  company: m.form_missing_company,
  startDate: m.form_missing_start_date,
  education: m.form_missing_education,
  institution: m.form_missing_institution,
  degree: m.form_missing_degree,
  graduation: m.form_missing_graduation,
} as const satisfies Record<CompletenessKind, () => string>;

export function missingBySection(
  items: readonly CompletenessItem[],
  steps: readonly StepId[],
): MissingSection[] {
  return steps.flatMap((step) => {
    const missing = items.filter((item) => item.step === step && !item.done);
    const [first] = missing;
    return first === undefined
      ? []
      : [{ step: first.step, first, kinds: missing.map(({ kind }) => kind) }];
  });
}

export function missingText(kinds: readonly CompletenessKind[]): string {
  const locale = getLocale();
  const text = new Intl.ListFormat(locale, { type: "unit" }).format(
    kinds.map((kind) => MISSING_TEXT[kind]()),
  );
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}
