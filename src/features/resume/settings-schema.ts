import { z } from "zod";

import {
  BACKGROUND_SECTION_IDS,
  CV_SECTION_IDS,
  FIXED_SECTION_ID,
  DEFAULT_ACCENT_COLOR,
  DEFAULT_FONT_SIZE,
  DEFAULT_PAGE_SIZE,
  DEFAULT_SPACING,
  DEFAULT_TEMPLATE_ID,
  FONT_SIZES,
  HEX_COLOR_PATTERN,
  OPTIONAL_SECTION_IDS,
  PAGE_SIZES,
  RENAMED_TEMPLATE_IDS,
  SPACINGS,
  TEMPLATE_IDS,
} from "#/features/resume/constants";
import { cleanFileName } from "#/features/resume/file-name";
import { isRecord } from "#/shared/lib/is-record";

export const sectionSettingSchema = z.strictObject({
  id: z.enum(CV_SECTION_IDS),
  visible: z.boolean(),
  title: z.string().optional(),
});

export const settingsSchema = z.strictObject({
  templateId: z.enum(TEMPLATE_IDS),
  accentColor: z.string().regex(HEX_COLOR_PATTERN).toLowerCase(),
  fontSize: z.enum(FONT_SIZES),
  spacing: z.enum(SPACINGS),
  pageSize: z.enum(PAGE_SIZES),
  sections: z.array(sectionSettingSchema),
  addedSections: z.array(z.enum(OPTIONAL_SECTION_IDS)),
  fileName: z.string().optional(),
});

export type SectionSetting = z.infer<typeof sectionSettingSchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type TemplateId = Settings["templateId"];
export type FontSize = Settings["fontSize"];
export type Spacing = Settings["spacing"];
export type PageSize = Settings["pageSize"];

function defaultSections(): SectionSetting[] {
  return CV_SECTION_IDS.map((id) => ({ id, visible: true }));
}

export const DEFAULT_SETTINGS: Settings = {
  templateId: DEFAULT_TEMPLATE_ID,
  accentColor: DEFAULT_ACCENT_COLOR,
  fontSize: DEFAULT_FONT_SIZE,
  spacing: DEFAULT_SPACING,
  pageSize: DEFAULT_PAGE_SIZE,
  sections: defaultSections(),
  addedSections: [...BACKGROUND_SECTION_IDS],
};

function parseSection(value: unknown): SectionSetting | undefined {
  const result = sectionSettingSchema.safeParse(value);
  if (!result.success) {
    return undefined;
  }
  const { id, visible } = result.data;
  const section: SectionSetting = { id, visible };
  const title = result.data.title?.trim();
  if (title) {
    section.title = title;
  }
  return section;
}

export function parseSections(value: unknown): SectionSetting[] {
  if (!Array.isArray(value)) {
    return defaultSections();
  }
  const sections: SectionSetting[] = [];
  for (const item of value) {
    const section = parseSection(item);
    if (section && !sections.some(({ id }) => id === section.id)) {
      sections.push(section);
    }
  }
  const has = (id: string) => sections.some((section) => section.id === id);
  for (const [index, id] of CV_SECTION_IDS.entries()) {
    if (has(id)) {
      continue;
    }
    const previous = CV_SECTION_IDS.slice(0, index).findLast(has);
    const at =
      previous === undefined
        ? 0
        : sections.findIndex((section) => section.id === previous) + 1;
    sections.splice(at, 0, { id, visible: true });
  }
  return sections.toSorted(
    (a, b) =>
      Number(b.id === FIXED_SECTION_ID) - Number(a.id === FIXED_SECTION_ID),
  );
}

export function parseAddedSections(value: unknown): Settings["addedSections"] {
  if (!Array.isArray(value)) {
    return [...DEFAULT_SETTINGS.addedSections];
  }
  return [
    ...new Set(
      value.flatMap((item) => OPTIONAL_SECTION_IDS.filter((id) => id === item)),
    ),
  ];
}

export function parseFileName(value: unknown): string | undefined {
  return typeof value === "string"
    ? cleanFileName(value) || undefined
    : undefined;
}

const lenientSettingsSchema = z.object({
  templateId: z
    .preprocess(
      (id) => RENAMED_TEMPLATE_IDS.get(id) ?? id,
      settingsSchema.shape.templateId,
    )
    .catch(DEFAULT_TEMPLATE_ID),
  accentColor: settingsSchema.shape.accentColor.catch(DEFAULT_ACCENT_COLOR),
  fontSize: settingsSchema.shape.fontSize.catch(DEFAULT_FONT_SIZE),
  spacing: settingsSchema.shape.spacing.catch(DEFAULT_SPACING),
  pageSize: settingsSchema.shape.pageSize.catch(DEFAULT_PAGE_SIZE),
  sections: z.unknown().optional().transform(parseSections),
  addedSections: z.unknown().optional().transform(parseAddedSections),
  fileName: z.unknown().optional().transform(parseFileName),
});

export function parseSettings(value: unknown): Settings {
  return lenientSettingsSchema.parse(isRecord(value) ? value : {});
}
