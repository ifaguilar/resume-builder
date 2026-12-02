import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";

// A new CV keeps the choices a person carries from one CV to the next (CV
// language, page size, accent color, template). Sections reset with the
// content they order, title and add.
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
