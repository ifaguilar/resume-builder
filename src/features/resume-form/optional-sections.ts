import {
  sectionSetting,
  updateSection,
} from "#/features/design/section-settings";
import {
  CV_SECTION_IDS,
  OPTIONAL_SECTION_IDS,
} from "#/features/resume/constants";
import type {
  CvSectionId,
  OptionalSectionId,
} from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings } from "#/features/resume/settings-schema";

// A value of the wrong type, or an entry with nothing the form edits, still
// needs its step so it can be seen and cleared.
export function isSectionPresent(value: unknown): boolean {
  return value !== undefined && !(Array.isArray(value) && value.length === 0);
}

function isCvSection(
  id: OptionalSectionId,
): id is OptionalSectionId & CvSectionId {
  return CV_SECTION_IDS.some((section) => section === id);
}

function withAddedSections(
  settings: Settings,
  ids: readonly OptionalSectionId[],
): Settings {
  const added = OPTIONAL_SECTION_IDS.filter(
    (id) => settings.addedSections.includes(id) || ids.includes(id),
  );
  return added.length === settings.addedSections.length
    ? settings
    : { ...settings, addedSections: added };
}

export function withAddedSection(
  settings: Settings,
  id: OptionalSectionId,
): Settings {
  return withAddedSections(settings, [id]);
}

// Sections with data count as added, so a step doesn't vanish when its last
// entry is deleted; only Remove takes it out.
export function withPresentSections(
  settings: Settings,
  resume: Resume | undefined,
): Settings {
  return withAddedSections(
    settings,
    OPTIONAL_SECTION_IDS.filter((id) => isSectionPresent(resume?.[id])),
  );
}

// A section added again later starts with the default title, shown.
export function withoutSection(
  settings: Settings,
  id: OptionalSectionId,
): Settings {
  const addedSections = settings.addedSections.filter((added) => added !== id);
  const sections = isCvSection(id)
    ? updateSection(settings.sections, id, () =>
        sectionSetting(id, true, undefined),
      )
    : settings.sections;
  if (
    addedSections.length === settings.addedSections.length &&
    sections === settings.sections
  ) {
    return settings;
  }
  return { ...settings, addedSections, sections };
}
