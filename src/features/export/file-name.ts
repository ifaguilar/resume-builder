import { MIN_FILE_NAME_WORDS } from "#/features/export/constants";
import { cvLanguage, documentWord } from "#/features/languages/cv-language";
import { FILE_NAME_SEPARATOR } from "#/features/resume/constants";
import { cleanFileName } from "#/features/resume/file-name";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";

export function fileTitle(
  resume: Resume,
  settings: Settings,
  untitled: string,
): string {
  if (settings.fileName) {
    return settings.fileName;
  }
  const name = cleanFileName(resume.basics?.name);
  if (name.split(FILE_NAME_SEPARATOR).length < MIN_FILE_NAME_WORDS) {
    return cleanFileName(untitled);
  }
  return cleanFileName(
    [name, documentWord(cvLanguage(resume), settings.pageSize)].join(
      FILE_NAME_SEPARATOR,
    ),
  );
}

export function downloadName(
  resume: Resume,
  settings: Settings,
  extension: string,
): string {
  return fileTitle(resume, settings, m.editor_file_untitled()) + extension;
}
