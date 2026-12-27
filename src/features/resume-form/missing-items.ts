import type { SectionStepId } from "#/features/resume-form/steps";
import { isCareerBreak } from "#/features/resume/career-break";
import type { Settings } from "#/features/resume/settings-schema";
import { cleanText, listValue } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

export type MissingKind =
  | "name"
  | "headline"
  | "email"
  | "phone"
  | "location"
  | "summary"
  | "skill"
  | "job"
  | "position"
  | "company"
  | "startDate"
  | "education"
  | "institution"
  | "degree"
  | "graduation";

export type MissingItem = {
  kind: MissingKind;
  step: SectionStepId;
  path: (string | number)[];
  target: "field" | "add";
};

type EntryRecord = Record<string, unknown>;

type EntryField = { kind: MissingKind; keys: readonly [string, ...string[]] };

type EntrySection = {
  section: "work" | "education";
  addKind: MissingKind;
  fields: readonly EntryField[];
  counts: (entry: unknown) => entry is EntryRecord;
};

const JOB_SECTION: EntrySection = {
  section: "work",
  addKind: "job",
  fields: [
    { kind: "position", keys: ["position"] },
    { kind: "company", keys: ["name"] },
    { kind: "startDate", keys: ["startDate"] },
  ],
  counts: (entry): entry is EntryRecord =>
    isRecord(entry) && !isCareerBreak(entry),
};

const DEGREE_SECTION: EntrySection = {
  section: "education",
  addKind: "education",
  fields: [
    { kind: "institution", keys: ["institution"] },
    { kind: "degree", keys: ["studyType", "area"] },
    { kind: "graduation", keys: ["endDate"] },
  ],
  counts: isRecord,
};

function filled(value: unknown): boolean {
  return cleanText(value) !== "";
}

function emptyFields(entry: EntryRecord, spec: EntrySection): EntryField[] {
  return spec.fields.filter(
    ({ keys }) => !keys.some((key) => filled(entry[key])),
  );
}

function entryItems(resume: EntryRecord, spec: EntrySection): MissingItem[] {
  let best: { index: number; empty: EntryField[] } | undefined;
  listValue(resume[spec.section]).forEach((entry, index) => {
    if (!spec.counts(entry)) {
      return;
    }
    const empty = emptyFields(entry, spec);
    if (best === undefined || empty.length < best.empty.length) {
      best = { index, empty };
    }
  });
  if (best === undefined) {
    return [
      {
        kind: spec.addKind,
        step: spec.section,
        path: [spec.section],
        target: "add",
      },
    ];
  }
  const { index, empty } = best;
  return empty.map(({ kind, keys }) => ({
    kind,
    step: spec.section,
    path: [spec.section, index, keys[0]],
    target: "field",
  }));
}

function hasSkill(skill: unknown): boolean {
  return (
    isRecord(skill) &&
    (filled(skill.name) || listValue(skill.keywords).some(filled))
  );
}

export function missingItems(
  resume: unknown,
  addedSections: Settings["addedSections"],
): MissingItem[] {
  const root = isRecord(resume) ? resume : {};
  const basics = isRecord(root.basics) ? root.basics : {};
  const location = isRecord(basics.location) ? basics.location : {};
  const items: MissingItem[] = [];

  function need(
    done: boolean,
    kind: MissingKind,
    step: SectionStepId,
    path: string[],
    target: MissingItem["target"] = "field",
  ) {
    if (!done) {
      items.push({ kind, step, path, target });
    }
  }

  need(filled(basics.name), "name", "personal", ["basics", "name"]);
  need(filled(basics.label), "headline", "personal", ["basics", "label"]);
  need(filled(basics.email), "email", "personal", ["basics", "email"]);
  need(filled(basics.phone), "phone", "personal", ["basics", "phone"]);
  need(
    filled(location.city) || filled(location.countryCode),
    "location",
    "personal",
    ["basics", "location", "city"],
  );
  need(filled(basics.summary), "summary", "summary", ["basics", "summary"]);
  need(
    listValue(root.skills).some(hasSkill),
    "skill",
    "skills",
    ["skills"],
    "add",
  );
  for (const spec of [JOB_SECTION, DEGREE_SECTION]) {
    if (addedSections.includes(spec.section)) {
      items.push(...entryItems(root, spec));
    }
  }
  return items;
}
