import type { CvWords } from "#/features/languages/constants";
import { EMPLOYMENT_TYPES } from "#/features/resume/constants";
import type { EmploymentType } from "#/features/resume/constants";
import { cleanText, textValue } from "#/features/resume/stored-value";

function isEmploymentType(text: string): text is EmploymentType {
  return EMPLOYMENT_TYPES.some((type) => type === text);
}

// A spec value in the CV's words; anything else as typed.
export function employmentTypeLabel(value: unknown, words: CvWords): string {
  const text = cleanText(value);
  return isEmploymentType(text) ? words.employmentTypes[text] : text;
}

// The text an input shows, untrimmed so typing a space keeps it.
export function employmentTypeInput(value: unknown, words: CvWords): string {
  const text = textValue(value);
  return isEmploymentType(text) ? words.employmentTypes[text] : text;
}

// A label in the CV's language, or a spec value, in any case, is stored as
// the spec value, so other JSON Resume tools read it.
export function employmentTypeValue(text: string, words: CvWords): string {
  const key = text.trim().toLocaleLowerCase(words.locale);
  const match = EMPLOYMENT_TYPES.find(
    (type) =>
      type === key ||
      words.employmentTypes[type].toLocaleLowerCase(words.locale) === key,
  );
  return match ?? text;
}
