import type { CvWords } from "#/features/languages/constants";
import { EMPLOYMENT_TYPES } from "#/features/resume/constants";
import type { EmploymentType } from "#/features/resume/constants";
import { cleanText, textValue } from "#/features/resume/stored-value";

function isEmploymentType(text: string): text is EmploymentType {
  return EMPLOYMENT_TYPES.some((type) => type === text);
}

export function employmentTypeLabel(value: unknown, words: CvWords): string {
  const text = cleanText(value);
  return isEmploymentType(text) ? words.employmentTypes[text] : text;
}

export function employmentTypeInput(value: unknown, words: CvWords): string {
  const text = textValue(value);
  return isEmploymentType(text) ? words.employmentTypes[text] : text;
}

export function employmentTypeValue(text: string, words: CvWords): string {
  const key = text.trim().toLocaleLowerCase(words.locale);
  const match = EMPLOYMENT_TYPES.find(
    (type) =>
      type === key ||
      words.employmentTypes[type].toLocaleLowerCase(words.locale) === key,
  );
  return match ?? text;
}
