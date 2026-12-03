import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type {
  CvSectionId,
  OptionalSectionId,
} from "#/features/resume/constants";
import type {
  SectionSetting,
  Settings,
} from "#/features/resume/settings-schema";

export function sectionTitleSetting(
  text: string,
  defaultTitle: string,
): string | undefined {
  const title = text.trim();
  return title === "" || title === defaultTitle ? undefined : title;
}

export function titleFieldText({
  text,
  value,
  previousValue,
  focused,
}: {
  text: string;
  value: string | undefined;
  previousValue: string | undefined;
  focused: boolean;
}): string {
  return value === previousValue || focused ? text : (value ?? "");
}

export function sectionSetting(
  id: CvSectionId,
  visible: boolean,
  title: string | undefined,
): SectionSetting {
  const section: SectionSetting = { id, visible };
  if (title !== undefined) {
    section.title = title;
  }
  return section;
}

export function updateSection(
  sections: SectionSetting[],
  id: CvSectionId,
  change: (section: SectionSetting) => SectionSetting,
): SectionSetting[] {
  const index = sections.findIndex((section) => section.id === id);
  const section = sections[index];
  if (section === undefined) {
    return sections;
  }
  const next = change(section);
  if (next.visible === section.visible && next.title === section.title) {
    return sections;
  }
  return sections.with(index, next);
}

export function isShownSection(
  id: CvSectionId,
  addedSections: readonly OptionalSectionId[],
): boolean {
  const isOptional = OPTIONAL_SECTION_IDS.some((optional) => optional === id);
  return !isOptional || addedSections.some((added) => added === id);
}

export function moveShownSection(
  sections: SectionSetting[],
  isShown: (id: CvSectionId) => boolean,
  from: number,
  to: number,
): SectionSetting[] {
  const [fixed, ...movable] = sections;
  const shown = movable.filter((section) => isShown(section.id));
  const item = shown[from];
  if (fixed === undefined || item === undefined || from === to) {
    return sections;
  }
  const rest = movable.filter((section) => section !== item);
  const neighbors = shown.filter((section) => section !== item);
  const passed = to > from ? neighbors[to - 1] : neighbors[to];
  if (passed === undefined) {
    return sections;
  }
  const at = rest.indexOf(passed) + (to > from ? 1 : 0);
  return [fixed, ...rest.toSpliced(at, 0, item)];
}

export function withSectionTitle(
  settings: Settings,
  id: CvSectionId,
  text: string,
  defaultTitle: string,
): Settings {
  const sections = updateSection(settings.sections, id, (section) =>
    sectionSetting(
      section.id,
      section.visible,
      sectionTitleSetting(text, defaultTitle),
    ),
  );
  return sections === settings.sections ? settings : { ...settings, sections };
}
