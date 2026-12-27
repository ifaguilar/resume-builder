import type {
  MissingItem,
  MissingKind,
} from "#/features/resume-form/missing-items";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { getLocale } from "#/paraglide/runtime.js";

export type MissingSection = {
  step: SectionStepId;
  first: MissingItem;
  kinds: MissingKind[];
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
} as const satisfies Record<MissingKind, () => string>;

export function missingBySection(
  items: readonly MissingItem[],
  steps: readonly StepId[],
): MissingSection[] {
  return steps.flatMap((step) => {
    const missing = items.filter((item) => item.step === step);
    const [first] = missing;
    return first === undefined
      ? []
      : [{ step: first.step, first, kinds: missing.map(({ kind }) => kind) }];
  });
}

export function missingText(kinds: readonly MissingKind[]): string {
  const locale = getLocale();
  const text = new Intl.ListFormat(locale, { type: "unit" }).format(
    kinds.map((kind) => MISSING_TEXT[kind]()),
  );
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
}
