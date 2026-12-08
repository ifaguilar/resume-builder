import { SAMPLE_NAME } from "#/features/landing/constants";
import { DEFAULT_CV_LANGUAGE } from "#/features/languages/constants";
import { documentWord } from "#/features/languages/cv-language";
import { FILE_NAME_SEPARATOR } from "#/features/resume/constants";
import { cleanFileName } from "#/features/resume/file-name";

const SAMPLE_PAGE_SIZE = "LETTER";

export function sampleFileName(extension: string): string {
  return (
    cleanFileName(
      [SAMPLE_NAME, documentWord(DEFAULT_CV_LANGUAGE, SAMPLE_PAGE_SIZE)].join(
        FILE_NAME_SEPARATOR,
      ),
    ) + extension
  );
}
