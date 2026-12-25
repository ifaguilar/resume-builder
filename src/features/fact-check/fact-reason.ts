import { m } from "#/paraglide/messages.js";

export const FACT_REASON_TEXTS = {
  missing: () => m.fact_check_missing(),
  reworded: () => m.fact_check_reworded(),
  shortened: () => m.fact_check_shortened(),
  accent: () => m.fact_check_accent(),
  month: () => m.fact_check_month(),
  prefix: () => m.fact_check_prefix(),
  otherEntry: () => m.fact_check_other_entry(),
  otherEnd: () => m.fact_check_other_end(),
  ended: () => m.fact_check_ended(),
  noText: () => m.fact_check_no_text(),
} as const;

export type FactReason = keyof typeof FACT_REASON_TEXTS;
