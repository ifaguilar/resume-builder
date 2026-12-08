import {
  COMPLETENESS_WEIGHTS,
  LOCATION_GROUP_FIELD,
} from "#/features/resume-form/constants";
import type {
  BackgroundSet,
  CompletenessWeights,
  WeightedKind,
} from "#/features/resume-form/constants";
import type { SectionStepId } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import { isCareerBreak } from "#/features/resume/career-break";
import type { Settings } from "#/features/resume/settings-schema";
import { cleanText, listValue } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

export type CompletenessKind = WeightedKind | "job" | "education";

export type CompletenessItem = {
  kind: CompletenessKind;
  step: SectionStepId;
  path: (string | number)[];
  points: number;
  done: boolean;
  target: "field" | "add";
};

export type Completeness = {
  percent: number;
  items: CompletenessItem[];
};

type EntryRecord = Record<string, unknown>;

type EntryField = { kind: WeightedKind; keys: readonly string[] };

type EntrySection = {
  section: "work" | "education";
  addKind: CompletenessKind;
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

function fieldDone(entry: EntryRecord, field: EntryField): boolean {
  return field.keys.some((key) => filled(entry[key]));
}

function backgroundSet(
  addedSections: Settings["addedSections"],
): BackgroundSet {
  const work = addedSections.includes("work");
  const education = addedSections.includes("education");
  if (work && education) {
    return "both";
  }
  if (work) {
    return "work";
  }
  return education ? "education" : "neither";
}

function bestEntry(
  entries: readonly unknown[],
  spec: EntrySection,
): { entry: EntryRecord; index: number } | undefined {
  let best: { entry: EntryRecord; index: number } | undefined;
  let bestCount = -1;
  entries.forEach((entry, index) => {
    if (!spec.counts(entry)) {
      return;
    }
    const count = spec.fields.filter((field) => fieldDone(entry, field)).length;
    if (count > bestCount) {
      best = { entry, index };
      bestCount = count;
    }
  });
  return best;
}

function entryItems(
  resume: EntryRecord,
  spec: EntrySection,
  weights: CompletenessWeights,
): CompletenessItem[] {
  const best = bestEntry(listValue(resume[spec.section]), spec);
  if (best === undefined) {
    return [
      {
        kind: spec.addKind,
        step: spec.section,
        path: [spec.section],
        points: spec.fields.reduce((sum, { kind }) => sum + weights[kind], 0),
        done: false,
        target: "add",
      },
    ];
  }
  return spec.fields.map((field) => ({
    kind: field.kind,
    step: spec.section,
    path: [spec.section, best.index, field.keys[0] ?? ""],
    points: weights[field.kind],
    done: fieldDone(best.entry, field),
    target: "field",
  }));
}

function hasSkill(skill: unknown): boolean {
  return (
    isRecord(skill) &&
    (filled(skill.name) || listValue(skill.keywords).some(filled))
  );
}

export function completeness(
  resume: unknown,
  addedSections: Settings["addedSections"],
): Completeness {
  const set = backgroundSet(addedSections);
  const weights = COMPLETENESS_WEIGHTS[set];
  const root = isRecord(resume) ? resume : {};
  const basics = isRecord(root.basics) ? root.basics : {};
  const location = isRecord(basics.location) ? basics.location : {};
  const field = (
    kind: WeightedKind,
    step: SectionStepId,
    path: (string | number)[],
    done: boolean,
  ): CompletenessItem => ({
    kind,
    step,
    path,
    points: weights[kind],
    done,
    target: "field",
  });
  const items: CompletenessItem[] = [
    field("name", "personal", ["basics", "name"], filled(basics.name)),
    field("headline", "personal", ["basics", "label"], filled(basics.label)),
    field("email", "personal", ["basics", "email"], filled(basics.email)),
    field("phone", "personal", ["basics", "phone"], filled(basics.phone)),
    field(
      "location",
      "personal",
      ["basics", "location", "city"],
      filled(location.city) || filled(location.countryCode),
    ),
    field("summary", "summary", ["basics", "summary"], filled(basics.summary)),
    {
      kind: "skill",
      step: "skills",
      path: ["skills"],
      points: weights.skill,
      done: listValue(root.skills).some(hasSkill),
      target: "add",
    },
  ];
  if (set === "both" || set === "work") {
    items.push(...entryItems(root, JOB_SECTION, weights));
  }
  if (set === "both" || set === "education") {
    items.push(...entryItems(root, DEGREE_SECTION, weights));
  }
  return {
    percent: items.reduce(
      (sum, item) => sum + (item.done ? item.points : 0),
      0,
    ),
    items,
  };
}

export function stepGain(
  items: readonly CompletenessItem[],
  step: SectionStepId,
): number {
  return items.reduce(
    (sum, item) => sum + (item.step === step && !item.done ? item.points : 0),
    0,
  );
}

export function sameItems(
  a: readonly CompletenessItem[],
  b: readonly CompletenessItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every((item, position) => {
      const other = b[position];
      return (
        other !== undefined &&
        item.kind === other.kind &&
        item.done === other.done &&
        item.points === other.points &&
        item.path.join() === other.path.join()
      );
    })
  );
}

export type FieldGain = { points: number; done: boolean };

export type FieldGains = ReadonlyMap<string, FieldGain>;

export function fieldGains(items: readonly CompletenessItem[]): FieldGains {
  return new Map(
    items
      .filter((item) => item.target === "field")
      .map((item) => [
        item.kind === "location"
          ? LOCATION_GROUP_FIELD
          : toFieldName(item.path),
        { points: item.points, done: item.done },
      ]),
  );
}

export function sameFieldGains(a: FieldGains, b: FieldGains): boolean {
  return (
    a.size === b.size &&
    [...a].every(([name, gain]) => {
      const other = b.get(name);
      return (
        other !== undefined &&
        other.points === gain.points &&
        other.done === gain.done
      );
    })
  );
}
