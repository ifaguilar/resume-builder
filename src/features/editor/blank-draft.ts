import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";

export function blankDraft(resume: Resume, settings: Settings): Draft {
  const language = resume.meta?.language;
  return {
    resume: language ? { meta: { language } } : {},
    settings: {
      ...DEFAULT_SETTINGS,
      templateId: settings.templateId,
      pageSize: settings.pageSize,
      accentColor: settings.accentColor,
    },
  };
}
