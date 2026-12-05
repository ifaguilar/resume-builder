import { ENTRY_TITLES } from "#/features/resume-form/entry-titles";
import type { EntryKey } from "#/features/resume-form/entry-titles";
import { isEntrySection } from "#/features/resume-form/field-layouts";
import { resumeSuggestions } from "#/features/resume-form/resume-suggestions";
import type {
  ResumeSuggestion,
  SuggestionKind,
} from "#/features/resume-form/resume-suggestions";
import type { SectionStepId } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import { stepOf } from "#/features/resume-form/warning-paths";
import { m } from "#/paraglide/messages.js";
import { isRecord } from "#/shared/lib/is-record";

type Path = (string | number)[];

export type EntryRef = { key: EntryKey; index: number };

export type SuggestionItem = {
  path: Path;
  text: string;
  target: "field" | "add";
  entry: EntryRef | undefined;
  hold: string;
};

const PROFILES_KEY = "basics.profiles" satisfies EntryKey;
const [BASICS, PROFILES] = PROFILES_KEY.split(".");
const ENTRY_INDEX_POSITION = 1;
const PROFILE_INDEX_POSITION = 2;

export function entryRef(
  path: readonly (string | number)[],
): EntryRef | undefined {
  const [section, second] = path;
  const index = path[ENTRY_INDEX_POSITION];
  if (isEntrySection(section) && typeof index === "number") {
    return { key: section, index };
  }
  const profileIndex = path[PROFILE_INDEX_POSITION];
  if (
    section === BASICS &&
    second === PROFILES &&
    typeof profileIndex === "number"
  ) {
    return { key: PROFILES_KEY, index: profileIndex };
  }
  return undefined;
}

function entryAt(resume: unknown, ref: EntryRef): unknown {
  if (!isRecord(resume)) {
    return undefined;
  }
  const list =
    ref.key === PROFILES_KEY
      ? isRecord(resume.basics)
        ? resume.basics.profiles
        : undefined
      : resume[ref.key];
  return Array.isArray(list) ? list[ref.index] : undefined;
}

export function fieldTargets(path: readonly (string | number)[]): string[] {
  const names: string[] = [];
  for (let end = path.length; end > 0; end -= 1) {
    names.push(toFieldName(path.slice(0, end)));
  }
  return names;
}

const SUGGESTION_TEXT: Record<SuggestionKind, (entry: string) => string> = {
  email: () => m.form_suggest_email(),
  phone: () => m.form_suggest_phone(),
  location: () => m.form_suggest_location(),
  skill: () => m.form_suggest_skill(),
  position: (entry) => m.form_suggest_position({ entry }),
  company: (entry) => m.form_suggest_company({ entry }),
  startDate: (entry) => m.form_suggest_start_date({ entry }),
};

function suggestionItem(
  suggestion: ResumeSuggestion,
  resume: unknown,
): SuggestionItem {
  const entry = entryRef(suggestion.path);
  const title = entry ? ENTRY_TITLES[entry.key](entryAt(resume, entry)) : "";
  return {
    path: suggestion.path,
    text: SUGGESTION_TEXT[suggestion.kind](title),
    target: suggestion.kind === "skill" ? "add" : "field",
    entry,
    hold: toFieldName(
      suggestion.kind === "location"
        ? suggestion.path.slice(0, -1)
        : suggestion.path,
    ),
  };
}

export function stepSuggestionItems(
  resume: unknown,
  step: SectionStepId,
): SuggestionItem[] {
  return resumeSuggestions(resume)
    .filter((suggestion) => stepOf(suggestion) === step)
    .map((suggestion) => suggestionItem(suggestion, resume));
}

export function sameSuggestionItems(
  a: readonly SuggestionItem[],
  b: readonly SuggestionItem[],
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (item, position) =>
        item.text === b[position]?.text &&
        item.path.join() === b[position]?.path.join(),
    )
  );
}

export function isHeldBy(
  item: SuggestionItem,
  focused: string | null,
): boolean {
  return (
    focused !== null &&
    (focused === item.hold ||
      focused.startsWith(`${item.hold}.`) ||
      focused.startsWith(`${item.hold}[`))
  );
}

export function withHeldItems(
  shown: readonly SuggestionItem[],
  items: readonly SuggestionItem[],
  focused: string | null,
): SuggestionItem[] {
  const open = new Set(items.map((item) => item.path.join()));
  const result = [...items];
  shown.forEach((item, position) => {
    if (!open.has(item.path.join()) && isHeldBy(item, focused)) {
      result.splice(Math.min(position, result.length), 0, item);
    }
  });
  return result;
}
