import { isCareerBreak } from "#/features/resume/career-break";
import { cleanText, listValue } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

export type SuggestionKind =
  | "email"
  | "phone"
  | "location"
  | "position"
  | "company"
  | "startDate"
  | "skill";

export type ResumeSuggestion = {
  path: (string | number)[];
  kind: SuggestionKind;
};

const JOB_FIELDS = [
  { key: "position", kind: "position" },
  { key: "name", kind: "company" },
  { key: "startDate", kind: "startDate" },
] as const satisfies readonly { key: string; kind: SuggestionKind }[];

function isEmpty(value: unknown): boolean {
  return cleanText(value) === "";
}

function basicsSuggestions(basics: unknown): ResumeSuggestion[] {
  if (basics !== undefined && !isRecord(basics)) {
    return [];
  }
  const suggestions: ResumeSuggestion[] = [];
  if (isEmpty(basics?.email)) {
    suggestions.push({ path: ["basics", "email"], kind: "email" });
  }
  if (isEmpty(basics?.phone)) {
    suggestions.push({ path: ["basics", "phone"], kind: "phone" });
  }
  const location = basics?.location;
  if (location === undefined || isRecord(location)) {
    if (isEmpty(location?.city) && isEmpty(location?.countryCode)) {
      suggestions.push({
        path: ["basics", "location", "city"],
        kind: "location",
      });
    }
  }
  return suggestions;
}

function workSuggestions(work: unknown): ResumeSuggestion[] {
  return listValue(work).flatMap((entry, index) => {
    if (!isRecord(entry) || isCareerBreak(entry)) {
      return [];
    }
    return JOB_FIELDS.filter(({ key }) => isEmpty(entry[key])).map(
      ({ key, kind }) => ({ path: ["work", index, key], kind }),
    );
  });
}

function hasSkill(skill: unknown): boolean {
  return (
    isRecord(skill) &&
    (!isEmpty(skill.name) || listValue(skill.keywords).some((k) => !isEmpty(k)))
  );
}

function skillSuggestions(skills: unknown): ResumeSuggestion[] {
  if (skills !== undefined && !Array.isArray(skills)) {
    return [];
  }
  return listValue(skills).some(hasSkill)
    ? []
    : [{ path: ["skills"], kind: "skill" }];
}

export function resumeSuggestions(resume: unknown): ResumeSuggestion[] {
  if (!isRecord(resume)) {
    return [];
  }
  return [
    ...basicsSuggestions(resume.basics),
    ...skillSuggestions(resume.skills),
    ...workSuggestions(resume.work),
  ];
}
