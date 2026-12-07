import {
  sectionSetting,
  updateSection,
} from "#/features/design/section-settings";
import {
  BACKGROUND_SECTION_IDS,
  OPTIONAL_SECTION_IDS,
} from "#/features/resume/constants";
import type { OptionalSectionId } from "#/features/resume/constants";
import { cvSectionOf } from "#/features/resume/optional-section-ids";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";

export function isSectionPresent(value: unknown): boolean {
  return value !== undefined && !(Array.isArray(value) && value.length === 0);
}

function withAddedSections(
  settings: Settings,
  ids: readonly OptionalSectionId[],
): Settings {
  const added = [
    ...settings.addedSections,
    ...ids.filter((id) => !settings.addedSections.includes(id)),
  ];
  return added.length === settings.addedSections.length
    ? settings
    : { ...settings, addedSections: added };
}

export function withAddedSection(
  settings: Settings,
  id: OptionalSectionId,
): Settings {
  const next = withAddedSections(settings, [id]);
  const cvSection = cvSectionOf(id);
  const section = next.sections.find((item) => item.id === cvSection);
  if (
    next === settings ||
    section === undefined ||
    BACKGROUND_SECTION_IDS.some((background) => background === id)
  ) {
    return next;
  }
  return {
    ...next,
    sections: [...next.sections.filter((item) => item !== section), section],
  };
}

export function withPresentSections(
  settings: Settings,
  resume: Resume | undefined,
): Settings {
  return withAddedSections(
    settings,
    OPTIONAL_SECTION_IDS.filter((id) => isSectionPresent(resume?.[id])),
  );
}

export function withoutSection(
  settings: Settings,
  id: OptionalSectionId,
): Settings {
  const addedSections = settings.addedSections.filter((added) => added !== id);
  const cvSection = cvSectionOf(id);
  const sections =
    cvSection === undefined
      ? settings.sections
      : updateSection(settings.sections, cvSection, () =>
          sectionSetting(cvSection, true, undefined),
        );
  if (
    addedSections.length === settings.addedSections.length &&
    sections === settings.sections
  ) {
    return settings;
  }
  return { ...settings, addedSections, sections };
}
