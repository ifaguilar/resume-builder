import type { CvSectionId } from "#/features/resume/constants";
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

// The title can also change from the Content tab, so the field takes a new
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

// Moves within the sections after the fixed first one.
export function moveSection(
  sections: SectionSetting[],
  from: number,
  to: number,
): SectionSetting[] {
  const [fixed, ...movable] = sections;
  const moved = movable.toSpliced(from, 1);
  const item = movable[from];
  if (fixed === undefined || item === undefined) {
    return sections;
  }
  return [fixed, ...moved.toSpliced(to, 0, item)];
}

// The Content tab's pencil and Design's title field write the same title.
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
