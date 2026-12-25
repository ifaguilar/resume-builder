import { fieldPattern } from "#/features/resume/field-pattern";
import { cleanText } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

export type FactPath = readonly (string | number)[];
export type FactKind =
  | "sentence"
  | "name"
  | "title"
  | "skill"
  | "date"
  | "phone"
  | "link"
  | "username"
  | "network"
  | "country"
  | "jobType"
  | "text";
export type Fact = {
  path: FactPath;
  kind: FactKind;
  value: string;
  entry: Record<string, unknown>;
};

const ENTRY_DEPTH = 2;
const NOT_FACTS: ReadonlySet<string> = new Set([
  "$schema",
  "meta",
  "languages[].scale.framework",
]);

const KIND_BY_PATTERN: Partial<Record<string, FactKind>> = {
  "work[].type": "jobType",
  "skills[].name": "skill",
};

const KIND_BY_FIELD: Partial<Record<string, FactKind>> = {
  name: "name",
  institution: "name",
  issuer: "name",
  organization: "name",
  area: "name",
  language: "name",
  city: "name",
  region: "name",
  location: "name",
  label: "title",
  position: "title",
  studyType: "title",
  keywords: "skill",
  startDate: "date",
  endDate: "date",
  date: "date",
  expiryDate: "date",
  releaseDate: "date",
  phone: "phone",
  email: "link",
  url: "link",
  username: "username",
  network: "network",
  countryCode: "country",
  fluency: "text",
  level: "text",
  score: "text",
  postalCode: "text",
  address: "text",
  credentialId: "text",
};

function kindOf(path: FactPath): FactKind {
  const field = path.findLast((segment) => typeof segment === "string");
  return (
    KIND_BY_PATTERN[fieldPattern(path)] ??
    KIND_BY_FIELD[String(field)] ??
    "sentence"
  );
}

export function factsOf(
  value: unknown,
  path: FactPath = [],
  entry: Record<string, unknown> = {},
): Fact[] {
  if (NOT_FACTS.has(fieldPattern(path))) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item: unknown, index) =>
      factsOf(item, [...path, index], entry),
    );
  }
  if (isRecord(value)) {
    return Object.entries(value).flatMap(([key, item]) =>
      factsOf(
        item,
        [...path, key],
        path.length === ENTRY_DEPTH ? value : entry,
      ),
    );
  }
  const text = cleanText(value);
  return text === "" ? [] : [{ path, kind: kindOf(path), value: text, entry }];
}
