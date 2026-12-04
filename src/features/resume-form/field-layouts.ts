import { fieldPattern } from "#/features/resume/field-pattern";
import type {
  Basics,
  Certificate,
  EducationEntry,
  Language,
  Location,
  Profile,
  Project,
  Resume,
  Skill,
  WorkEntry,
} from "#/features/resume/resume-schema";

export type FieldGrid =
  | "pair"
  | "widePair"
  | "language"
  | "profile"
  | "location";

export type FieldRow<N extends string> = {
  readonly names: readonly N[];
  readonly grid?: FieldGrid;
};

type Layout<T> = readonly FieldRow<keyof T & string>[];

export type LayoutName<L extends readonly FieldRow<string>[]> =
  L[number]["names"][number];

export const BASICS_LAYOUT = [
  { names: ["name"] },
  { names: ["label"] },
  { names: ["email", "phone"], grid: "pair" },
  { names: ["url"] },
] as const satisfies Layout<Basics>;

export const SUMMARY_LAYOUT = [
  { names: ["summary"] },
] as const satisfies Layout<Basics>;

export const LOCATION_LAYOUT = [
  { names: ["city", "region", "countryCode"], grid: "location" },
] as const satisfies Layout<Location>;

export const PROFILE_LAYOUT = [
  { names: ["network", "url"], grid: "profile" },
] as const satisfies Layout<Profile>;

export const WORK_LAYOUT = [
  { names: ["position"] },
  { names: ["name"] },
  { names: ["type", "location"], grid: "pair" },
  { names: ["startDate", "endDate"], grid: "pair" },
  { names: ["highlights"] },
] as const satisfies Layout<WorkEntry>;

export const CAREER_BREAK_LAYOUT = [
  { names: ["summary"] },
  { names: ["startDate", "endDate"], grid: "pair" },
  { names: ["highlights"] },
] as const satisfies Layout<WorkEntry>;

export const EDUCATION_LAYOUT = [
  { names: ["institution"] },
  { names: ["studyType", "area"], grid: "widePair" },
  { names: ["endDate"] },
] as const satisfies Layout<EducationEntry>;

export const SKILL_LAYOUT = [
  { names: ["name"] },
  { names: ["keywords"] },
] as const satisfies Layout<Skill>;

export const PROJECT_LAYOUT = [
  { names: ["name"] },
  { names: ["description"] },
  { names: ["url"] },
  { names: ["highlights"] },
  { names: ["keywords"] },
] as const satisfies Layout<Project>;

export const LANGUAGE_LAYOUT = [
  { names: ["language", "fluency", "scale"], grid: "language" },
] as const satisfies Layout<Language>;

export const CERTIFICATE_LAYOUT = [
  { names: ["name"] },
  { names: ["issuer", "date"], grid: "widePair" },
  { names: ["url"] },
] as const satisfies Layout<Certificate>;

const ENTRY_LAYOUTS = {
  work: WORK_LAYOUT,
  education: EDUCATION_LAYOUT,
  skills: SKILL_LAYOUT,
  projects: PROJECT_LAYOUT,
  languages: LANGUAGE_LAYOUT,
  certificates: CERTIFICATE_LAYOUT,
} as const satisfies Partial<Record<keyof Resume, readonly FieldRow<string>[]>>;

export type EntrySectionId = keyof typeof ENTRY_LAYOUTS;

export function isEntrySection(section: unknown): section is EntrySectionId {
  return typeof section === "string" && Object.hasOwn(ENTRY_LAYOUTS, section);
}

function patterns(
  prefix: readonly (string | number)[],
  layout: readonly FieldRow<string>[],
): string[] {
  return layout.flatMap((row) =>
    row.names.map((name) => fieldPattern([...prefix, name])),
  );
}

export const EDITED_FIELDS: ReadonlySet<string> = new Set([
  ...patterns(["basics"], BASICS_LAYOUT),
  ...patterns(["basics"], SUMMARY_LAYOUT),
  ...patterns(["basics", "location"], LOCATION_LAYOUT),
  ...patterns(["basics", "profiles", 0], PROFILE_LAYOUT),
  ...Object.entries(ENTRY_LAYOUTS).flatMap(([section, layout]) =>
    patterns([section, 0], layout),
  ),
]);

export const EDITED_CAREER_BREAK_FIELDS: ReadonlySet<string> = new Set(
  patterns(["work", 0], CAREER_BREAK_LAYOUT),
);
