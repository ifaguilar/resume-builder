import type { CvLanguage } from "#/features/languages/constants";
import { cvWords } from "#/features/languages/cv-language";
import { formatDateRange } from "#/features/templates/format";

const CV_LANGUAGE_SAMPLE_START = "2023-09";
const CV_LANGUAGE_SAMPLE_SEPARATOR = " · ";

export function cvLanguageSample(language: CvLanguage): string {
  const words = cvWords(language);
  return (
    words.sectionTitles.experience +
    CV_LANGUAGE_SAMPLE_SEPARATOR +
    formatDateRange(CV_LANGUAGE_SAMPLE_START, undefined, words)
  );
}
