import type { FactPath } from "#/features/fact-check/field-rules";
import { findDate } from "#/features/fact-check/find-coded-fact";
import { findName, findSentences } from "#/features/fact-check/find-text-fact";
import type { Finding } from "#/features/fact-check/find-text-fact";
import { lineAt } from "#/features/fact-check/source-text";
import type { SourceText } from "#/features/fact-check/source-text";
import type { Resume } from "#/features/resume/resume-schema";
import { cleanText, listValue } from "#/features/resume/stored-value";
import { isRecord } from "#/shared/lib/is-record";

type EntryRecord = Record<string, unknown>;
type Entry = { record: EntryRecord; headingFields: readonly string[] };
type Block = {
  first: number;
  lastHeading: number;
  last: number;
  holds: Set<string>;
};
export type EntryBlocks = {
  owns: (entry: EntryRecord, path: FactPath, line: number) => boolean;
};

const HEADING_FIELDS = {
  work: ["name", "position"],
  volunteer: ["organization", "position"],
  education: ["institution", "area", "studyType"],
  projects: ["name"],
  certificates: ["name", "issuer"],
} as const satisfies Partial<Record<keyof Resume, readonly string[]>>;

const DATE_FIELDS = ["startDate", "endDate", "date"];
const WHERE = "where";
const DATE = "date";
const LOCATION = "location";
const SAME_ROW_SHARE = 0.3;
const MOST_OF_LINE = 2;
const LINES_APART = 2;

function readEntries(resume: Resume): Entry[] {
  return Object.entries(HEADING_FIELDS).flatMap(([section, headingFields]) =>
    listValue(Reflect.get(resume, section))
      .filter(isRecord)
      .map((record) => ({ record, headingFields })),
  );
}

function linesOf(source: SourceText, { reason, matches }: Finding): number[] {
  return reason === undefined
    ? matches.map(({ from }) => lineAt(source, from))
    : [];
}

function headingLines(source: SourceText, entry: Entry, field: string) {
  const value = cleanText(entry.record[field]);
  return value === "" ? [] : linesOf(source, findName(source, value));
}

function isSameRow(source: SourceText, a: number, b: number): boolean {
  const one = source.lines[a];
  const other = source.lines[b];
  if (!one || !other || one.page !== other.page) {
    return false;
  }
  const shared =
    Math.min(one.box.top, other.box.top) -
    Math.max(one.box.bottom, other.box.bottom);
  const height = Math.min(
    one.box.top - one.box.bottom,
    other.box.top - other.box.bottom,
  );
  return shared > height * SAME_ROW_SHARE;
}

function sharesColumn(source: SourceText, a: number, b: number): boolean {
  const one = source.lines[a]?.box;
  const other = source.lines[b]?.box;
  return (
    one !== undefined &&
    other !== undefined &&
    one.left < other.right &&
    other.left < one.right
  );
}

function isBesideHeading(source: SourceText, block: Block, line: number) {
  for (let row = block.first; row <= block.lastHeading; row++) {
    if (row === line || isSameRow(source, row, line)) {
      return true;
    }
  }
  return false;
}

function headingsByLine(source: SourceText, entries: Entry[]): Set<string>[] {
  const headings = source.lines.map(() => new Set<string>());
  for (const entry of entries) {
    entry.headingFields.forEach((field, index) => {
      for (const line of headingLines(source, entry, field)) {
        headings[line]?.add(index === 0 ? WHERE : field);
      }
    });
  }
  for (const { from, to, role } of source.dates) {
    const line = lineAt(source, from);
    const length = source.lines[line]?.text.length ?? 0;
    const held = headings[line];
    if (role || held?.size || (to - from) * MOST_OF_LINE >= length) {
      held?.add(DATE);
    }
  }
  return headings;
}

function datesAside(source: SourceText, headings: Set<string>[]): Set<number> {
  const isHeading = (line: number) =>
    [...(headings[line] ?? [])].some((field) => field !== DATE);
  return new Set(
    headings.flatMap((held, line) =>
      held.has(DATE) &&
      !isHeading(line) &&
      ![line - 1, line + 1].some(
        (next) => isHeading(next) && sharesColumn(source, line, next),
      ) &&
      headings.some(
        (_, other) => isHeading(other) && isSameRow(source, line, other),
      )
        ? [line]
        : [],
    ),
  );
}

function readBlocks(
  source: SourceText,
  headings: Set<string>[],
  aside: Set<number>,
): Block[] {
  const blocks: Block[] = [];
  headings.forEach((held, line) => {
    if (held.size === 0 || aside.has(line)) {
      return;
    }
    const open = blocks.at(-1);
    const continues =
      open !== undefined &&
      line - open.lastHeading <= LINES_APART &&
      ![...held].some((field) => open.holds.has(field));
    if (continues) {
      open.lastHeading = line;
      held.forEach((field) => open.holds.add(field));
    } else {
      blocks.push({
        first: line,
        lastHeading: line,
        last: line,
        holds: new Set(held),
      });
    }
  });
  for (const block of blocks) {
    if ([...aside].some((line) => isBesideHeading(source, block, line))) {
      block.holds.add(DATE);
    }
  }
  const starts = new Set(
    source.dates
      .filter(({ role }) => role === "start")
      .map(({ from }) => lineAt(source, from)),
  );
  const real = blocks.filter(
    ({ holds, first }) => holds.size > 1 || starts.has(first),
  );
  real.forEach((block, index) => {
    block.last = (real[index + 1]?.first ?? source.lines.length) - 1;
  });
  return real;
}

function evidenceLines(source: SourceText, entry: Entry): number[][] {
  const { record, headingFields } = entry;
  return [
    ...headingFields.map((field) => headingLines(source, entry, field)),
    ...DATE_FIELDS.map((field) =>
      linesOf(source, findDate(source, cleanText(record[field]))),
    ),
    ...listValue(record.highlights).map((highlight) =>
      findSentences(source, cleanText(highlight)).flatMap((finding) =>
        linesOf(source, finding),
      ),
    ),
  ];
}

export function placeEntries(source: SourceText, resume: Resume): EntryBlocks {
  const entries = readEntries(resume);
  const headings = headingsByLine(source, entries);
  const aside = datesAside(source, headings);
  const blocks = readBlocks(source, headings, aside);
  const placed = new Map<
    EntryRecord,
    { block: Block; headingFields: readonly string[] }
  >();
  const taken = new Set<Block>();

  function isInside(block: Block, line: number): boolean {
    const isIn = (other: Block) => line >= other.first && line <= other.last;
    if (aside.has(line)) {
      return isBesideHeading(source, block, line);
    }
    return (
      isIn(block) ||
      (!blocks.some(isIn) && isBesideHeading(source, block, line))
    );
  }

  for (const entry of entries) {
    const evidence = evidenceLines(source, entry);
    let best: Block | undefined;
    let bestScore = 0;
    for (const block of blocks) {
      const score = evidence.filter((lines) =>
        lines.some((line) => isInside(block, line)),
      ).length;
      if (!taken.has(block) && score > bestScore) {
        best = block;
        bestScore = score;
      }
    }
    if (best) {
      taken.add(best);
      placed.set(entry.record, {
        block: best,
        headingFields: entry.headingFields,
      });
    }
  }

  return {
    owns(entry, path, line) {
      const place = placed.get(entry);
      if (!place) {
        return true;
      }
      const { block, headingFields } = place;
      const heading = headingFields.indexOf(String(path.at(-1)));
      const mayBeAbove = heading === 0 || path.includes(LOCATION);
      if (heading === -1 && !mayBeAbove) {
        return isInside(block, line);
      }
      if (isInside(block, line) && (heading === -1 || line >= block.first)) {
        return true;
      }
      if (!mayBeAbove || block.holds.has(WHERE)) {
        return false;
      }
      const above = blocks.findLast(
        ({ first, holds }) => first < block.first && holds.has(WHERE),
      );
      return above !== undefined && isBesideHeading(source, above, line);
    },
  };
}
