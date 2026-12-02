import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type {
  CvSectionId,
  OptionalSectionId,
} from "#/features/resume/constants";
import type {
  SectionSetting,
  Settings,
} from "#/features/resume/settings-schema";

// A title that only repeats the default isn't kept, so it can't hold the old
// language's word after the CV language changes.
export function sectionTitleSetting(
  text: string,
  defaultTitle: string,
): string | undefined {
  const title = text.trim();
  return title === "" || title === defaultTitle ? undefined : title;
}

// The title can also change from the step heading, so the field takes a new
// stored title unless someone is typing in it.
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
  // Returning the same list lets React skip an edit that changed nothing.
  if (next.visible === section.visible && next.title === section.title) {
    return sections;
  }
  return sections.with(index, next);
}

// Design lists optional sections only once they're added.
export function isShownSection(
  id: CvSectionId,
  addedSections: readonly OptionalSectionId[],
): boolean {
  const isOptional = OPTIONAL_SECTION_IDS.some((optional) => optional === id);
  return !isOptional || addedSections.some((added) => added === id);
}

// From and to count the shown sections after the fixed first one. The moved
// section lands right after the shown section it passes going down, or right
// before it going up, so hidden sections keep their place among the others.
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

// The step heading's pencil and Customize's title field write the same title.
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
