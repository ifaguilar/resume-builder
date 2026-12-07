import { FormApi } from "@tanstack/react-form";
import { describe, expect, it } from "vitest";

import {
  COUNTRY_CODES,
  countryName,
  listCountries,
} from "#/features/languages/countries";
import { ENTRY_TITLE_SEPARATOR } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import {
  BASICS_LAYOUT,
  CAREER_BREAK_LAYOUT,
  EDITED_CAREER_BREAK_FIELDS,
  EDITED_FIELDS,
  LOCATION_LAYOUT,
  PROFILE_LAYOUT,
  WORK_LAYOUT,
} from "#/features/resume-form/field-layouts";
import {
  pasteBullets,
  tidyBullets,
  toBulletLines,
} from "#/features/resume-form/fields/bullet-list";
import { commitIfChanged } from "#/features/resume-form/fields/commit-if-changed";
import {
  formatDisplayDate,
  formatLongMonthYear,
  formatShortMonth,
  initialFocusMonth,
  moveMonth,
  moveYear,
  toMonthValue,
  yearPageStart,
} from "#/features/resume-form/fields/date-picker-utils";
import {
  addKeywords,
  replaceKeyword,
} from "#/features/resume-form/fields/keyword-list";
import {
  hasContent,
  hasResumeContent,
} from "#/features/resume-form/has-content";
import {
  createKeys,
  insertItems,
  moveItem,
  removeItem,
  syncKeys,
} from "#/features/resume-form/list-keys";
import {
  withAddedSection,
  withoutSection,
} from "#/features/resume-form/optional-sections";
import { resumeWarningsValidator } from "#/features/resume-form/resume-warnings-validator";
import { stepStatuses } from "#/features/resume-form/step-status";
import { shownSteps } from "#/features/resume-form/steps";
import { toFieldName } from "#/features/resume-form/to-field-name";
import { toOptionalText } from "#/features/resume-form/to-optional-text";
import { resumeFormOptions } from "#/features/resume-form/use-resume-form";
import {
  indexWarnings,
  isWarningIndex,
} from "#/features/resume-form/warning-index";
import { hasInput, stepOf } from "#/features/resume-form/warning-paths";
import {
  CAREER_BREAK_TYPE,
  OPTIONAL_SECTION_IDS,
  WARNING_MESSAGES,
} from "#/features/resume/constants";
import {
  fieldNamePattern,
  fieldPattern,
} from "#/features/resume/field-pattern";
import { formatLocation } from "#/features/resume/format-location";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { withHttps } from "#/features/resume/with-https";
import { m } from "#/paraglide/messages.js";

const fixtures = import.meta.glob<Resume>(
  ["/tests/fixtures/*.json", "/src/features/sample/*.json"],
  {
    eager: true,
    import: "default",
  },
);

function warningAt(path: (string | number)[]) {
  return { path, message: "" };
}

function statusesOf(resume: Resume, warnings: ReturnType<typeof warningAt>[]) {
  return stepStatuses(resume, indexWarnings(warnings, resume), [
    "work",
    "education",
  ]);
}

describe("toFieldName", () => {
  it.each([
    [[], ""],
    [["basics"], "basics"],
    [["basics", "email"], "basics.email"],
    [["basics", "location", "city"], "basics.location.city"],
    [["work", 1, "startDate"], "work[1].startDate"],
    [["work", 0, "highlights", 2], "work[0].highlights[2]"],
    [["basics", "profiles", 0, "url"], "basics.profiles[0].url"],
  ] as const)("%j becomes %s", (path, name) => {
    expect(toFieldName(path)).toBe(name);
  });
});

describe("resumeWarningsValidator", () => {
  it.each(Object.entries(fixtures))("%s has no warnings", (_, resume) => {
    expect(resumeWarningsValidator({ value: resume })).toBeUndefined();
  });

  it("puts each warning on its field and keeps the full list", () => {
    const value: Resume = {
      basics: { email: "not-an-email" },
      work: [{}, { startDate: "2024-13" }],
    };
    const result = resumeWarningsValidator({ value });

    expect(result?.fields).toEqual({
      "basics.email": [{ message: WARNING_MESSAGES.email() }],
      "work[1].startDate": [{ message: WARNING_MESSAGES.date() }],
    });
    expect(result?.form.warnings).toEqual([
      { path: ["basics", "email"], message: WARNING_MESSAGES.email() },
      { path: ["work", 1, "startDate"], message: WARNING_MESSAGES.date() },
    ]);
  });

  it("keeps every warning when one field has several", () => {
    const value: Resume = { work: [{ startDate: "2023-13-45" }] };
    const result = resumeWarningsValidator({ value });

    expect(result?.fields["work[0].startDate"]).toEqual([
      { message: WARNING_MESSAGES.date() },
      { message: WARNING_MESSAGES.nonexistentDate() },
    ]);
  });

  it("shows warnings of the starting resume as change errors on mount", async () => {
    const value: Resume = { basics: { email: "not-an-email" } };
    const form = new FormApi({ ...resumeFormOptions, defaultValues: value });

    form.mount();
    await Promise.resolve();

    expect(form.state.errorMap.onChange?.warnings).toEqual([
      { path: ["basics", "email"], message: WARNING_MESSAGES.email() },
    ]);
    expect(form.getFieldMeta("basics.email")?.errorMap.onChange).toEqual([
      { message: WARNING_MESSAGES.email() },
    ]);
  });

  it("gives each unknown key its own field name", () => {
    const value = { basics: { extra: 1, other: 2 } };
    const result = resumeWarningsValidator({ value });

    expect(Object.keys(result?.fields ?? {})).toEqual([
      "basics.extra",
      "basics.other",
    ]);
  });
});

describe("warning paths", () => {
  it.each([
    [["work", 0, "url"], "work"],
    [["basics", "email"], "personal"],
    [["basics"], "personal"],
    [["basics", "summary"], "summary"],
    [["languages", 1, "fluency"], "languages"],
    [["certificates", 0, "date"], "certificates"],
    [["volunteer", 0, "startDate"], "personal"],
    [["awards", 0, "date"], "personal"],
    [["publications", 0, "url"], "personal"],
    [["interests", 0, "name"], "personal"],
    [["references", 0, "name"], "personal"],
    [["meta", "version"], "personal"],
    [["add"], "personal"],
    [["summary"], "personal"],
    [[], "personal"],
  ] as const)("finds the step of %j", (path, step) => {
    expect(stepOf(warningAt([...path]))).toBe(step);
  });

  it.each([
    [["basics", "email"], true],
    [["basics", "location", "city"], true],
    [["basics", "profiles", 0, "url"], true],
    [["work", 1, "startDate"], true],
    [["education", 0, "endDate"], true],
    [["languages", 0, "fluency"], true],
    [["certificates", 0, "date"], true],
    [["certificates", 0, "url"], true],
    [["basics", "location", "address"], false],
    [["basics", "profiles", 0, "username"], false],
    [["work", 0, "url"], false],
    [["education", 0, "score"], false],
    [["education", 0, "courses"], false],
    [["education", 0, "startDate"], false],
    [["skills", 0, "level"], false],
    [["projects", 0, "startDate"], false],
    [["basics", "image"], false],
    [["basics", "nickname"], false],
    [["basics", "custom", "theme"], false],
    [["basics", "location"], false],
    [["work", 0, "nickname"], false],
    [["work", 0, "location", "city"], false],
    [["work", 0, "highlights", 2], false],
    [["projects", 0, "roles"], false],
    [["certificates", 0, "expiryDate"], false],
    [["certificates", 0, "credentialId"], false],
    [["volunteer", 0, "url"], false],
    [["custom", "foo"], false],
  ] as const)("%j has an input: %s", (path, expected) => {
    expect(hasInput(warningAt([...path]), {})).toBe(expected);
  });

  it.each([
    ["position", false, true],
    ["name", false, true],
    ["type", false, true],
    ["location", false, true],
    ["startDate", true, true],
    ["endDate", true, true],
    ["summary", true, false],
    ["highlights", true, true],
  ] as const)(
    "a career break's %s has an input: %s (a job's: %s)",
    (key, breakExpected, jobExpected) => {
      const resume: Resume = {
        work: [
          { name: "Acme", position: "Engineer" },
          { type: CAREER_BREAK_TYPE },
        ],
      };
      expect(hasInput(warningAt(["work", 1, key]), resume)).toBe(breakExpected);
      expect(hasInput(warningAt(["work", 0, key]), resume)).toBe(jobExpected);
    },
  );
});

function layoutNames(layout: readonly { names: readonly string[] }[]) {
  return layout.flatMap((row) => row.names);
}

describe("field layouts", () => {
  it.each([
    [["basics", "email"], "basics.email"],
    [["basics", "profiles", 3, "url"], "basics.profiles[].url"],
    [["work", 12, "highlights", 2], "work[].highlights[]"],
    [[], ""],
  ] as const)("turns %j into the pattern %s", (path, pattern) => {
    expect(fieldPattern([...path])).toBe(pattern);
    expect(fieldNamePattern(toFieldName([...path]))).toBe(pattern);
  });

  it.each([
    ["basics.", BASICS_LAYOUT],
    ["basics.location.", LOCATION_LAYOUT],
    ["basics.profiles[].", PROFILE_LAYOUT],
    ["work[].", WORK_LAYOUT],
  ] as const)("lists every %s field as edited", (prefix, layout) => {
    for (const name of layoutNames(layout)) {
      expect(EDITED_FIELDS.has(prefix + name)).toBe(true);
    }
  });

  it("lists only the career break's own fields for a break", () => {
    expect([...EDITED_CAREER_BREAK_FIELDS]).toEqual(
      layoutNames(CAREER_BREAK_LAYOUT).map((name) => "work[]." + name),
    );
    expect(EDITED_CAREER_BREAK_FIELDS.has("work[].position")).toBe(false);
  });
});

describe("date picker", () => {
  it("focuses the selected month, else this month, else January", () => {
    const today = Temporal.PlainDate.from({ year: 2026, month: 11, day: 2 });
    expect(initialFocusMonth({ year: 2023, month: 9 }, 2023, today)).toBe(9);
    expect(initialFocusMonth({ year: 2023, month: 9 }, 2026, today)).toBe(11);
    expect(initialFocusMonth({ year: 2019 }, 2019, today)).toBe(1);
    expect(initialFocusMonth(undefined, 2026, today)).toBe(11);
    expect(initialFocusMonth(undefined, 2020, today)).toBe(1);
  });

  it("zero-pads the month", () => {
    expect(toMonthValue(2023, 9)).toBe("2023-09");
    expect(toMonthValue(2023, 12)).toBe("2023-12");
  });

  it.each([
    ["2023-09", "Sep 2023"],
    ["2019", "2019"],
    ["2023-09-15", "Sep 15, 2023"],
    ["2023-01", "Jan 2023"],
    ["Sept 2023", "Sept 2023"],
  ])("shows %s as %s", (value, display) => {
    expect(formatDisplayDate(value)).toBe(display);
  });

  it("names each month in the grid", () => {
    expect(formatShortMonth(5)).toBe("May");
    expect(formatShortMonth(12)).toBe("Dec");
    expect(formatLongMonthYear(2023, 9)).toBe("September 2023");
    expect(formatLongMonthYear(1999, 1)).toBe("January 1999");
  });
});

describe("helpers", () => {
  it("stores an emptied input as undefined", () => {
    expect(toOptionalText("")).toBeUndefined();
    expect(toOptionalText(" ")).toBe(" ");
    expect(toOptionalText("Ana")).toBe("Ana");
  });

  it.each([
    [{}, false],
    [{ name: "" }, false],
    [{ highlights: [""] }, false],
    [{ name: "   ", keywords: [] }, false],
    [{ location: { city: "Lima" } }, true],
    [{ highlights: ["", "Shipped it"] }, true],
    [{ custom: { rank: 1 } }, true],
  ])("%j has content: %s", (entry, expected) => {
    expect(hasContent(entry)).toBe(expected);
  });

  it("ignores the CV language when asking whether a resume has content", () => {
    expect(hasResumeContent({ meta: { language: "es" } })).toBe(false);
    expect(hasResumeContent({ basics: { name: "Ana" } })).toBe(true);
  });

  it("formats a structured location", () => {
    expect(
      formatLocation({ city: "Lima", region: " ", countryCode: "PE" }),
    ).toBe("Lima, PE");
    expect(formatLocation({})).toBe("");
  });

  it("titles an entry from its filled-in parts", () => {
    expect(entryTitle(["Developer", "Acme"], "New")).toBe("Developer · Acme");
    expect(entryTitle([undefined, "Acme"], "New")).toBe("Acme");
    expect(entryTitle(["", " "], "New")).toBe("New");
  });
});

describe("countries", () => {
  it("lists every ISO 3166-1 alpha-2 code once", () => {
    expect(COUNTRY_CODES).toHaveLength(249);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });

  it("names every code from offline browser data", () => {
    const unnamed = COUNTRY_CODES.filter(
      (code) => countryName(code, "en") === code,
    );
    expect(unnamed).toEqual([]);
  });

  it("names a code in the given locale, and keeps unknown codes", () => {
    expect(countryName("MX", "en")).toBe("Mexico");
    expect(countryName("MX", "es")).toBe("México");
    expect(countryName("QQ", "en")).toBe("QQ");
  });

  it("keeps a code that isn't a region as typed", () => {
    expect(countryName("Spain", "en")).toBe("Spain");
    expect(countryName("34", "en")).toBe("34");
  });

  it("sorts countries by name", () => {
    const names = listCountries("en").map((country) => country.name);
    expect(names).toEqual(names.toSorted((a, b) => a.localeCompare(b, "en")));
    expect(names[0]).toBe("Afghanistan");
  });
});

describe("bullets", () => {
  it("drops empty bullets and trims the rest", () => {
    expect(tidyBullets([" a ", "", "  ", "b"])).toEqual(["a", "b"]);
    expect(tidyBullets(["", " "])).toEqual([]);
  });

  it("leaves tidy bullets as they are", () => {
    expect(tidyBullets(["Led **the** redesign", "Built it"])).toEqual([
      "Led **the** redesign",
      "Built it",
    ]);
  });
});

describe("withHttps", () => {
  it.each([
    ["diego.dev", "https://diego.dev"],
    ["linkedin.com/in/diego-ramirez", "https://linkedin.com/in/diego-ramirez"],
    ["www.example.com", "https://www.example.com"],
    ["https://diego.dev", "https://diego.dev"],
    ["http://old.example.com", "http://old.example.com"],
    ["mailto:diego@example.com", "mailto:diego@example.com"],
    ["not a url", "not a url"],
    ["localhost", "localhost"],
    ["\\\\host.example\\share", "\\\\host.example\\share"],
  ])("%s becomes %s", (value, expected) => {
    expect(withHttps(value)).toBe(expected);
  });
});

describe("moveMonth", () => {
  it.each([
    [2023, 5, "ArrowRight", { year: 2023, month: 6 }],
    [2023, 5, "ArrowLeft", { year: 2023, month: 4 }],
    [2023, 5, "ArrowDown", { year: 2023, month: 8 }],
    [2023, 5, "ArrowUp", { year: 2023, month: 2 }],
    [2023, 1, "ArrowLeft", { year: 2022, month: 12 }],
    [2023, 12, "ArrowRight", { year: 2024, month: 1 }],
    [2023, 2, "ArrowUp", { year: 2022, month: 11 }],
    [2023, 7, "Home", { year: 2023, month: 1 }],
    [2023, 7, "End", { year: 2023, month: 12 }],
    [2023, 7, "Tab", undefined],
    [1000, 1, "ArrowLeft", undefined],
  ])("%i-%i %s", (year, month, key, expected) => {
    expect(moveMonth(year, month, key)).toEqual(expected);
  });

  it("stops at the last year allowed", () => {
    const bounds = { maxYear: 2026 };
    expect(moveMonth(2026, 12, "ArrowRight", bounds)).toBeUndefined();
    expect(moveMonth(2026, 11, "ArrowDown", bounds)).toBeUndefined();
    expect(moveMonth(2026, 8, "ArrowDown", bounds)).toEqual({
      year: 2026,
      month: 11,
    });
  });

  it("stops at the first year allowed", () => {
    const bounds = { minYear: 1926 };
    expect(moveMonth(1926, 1, "ArrowLeft", bounds)).toBeUndefined();
    expect(moveMonth(1926, 2, "ArrowUp", bounds)).toBeUndefined();
    expect(moveMonth(1926, 5, "ArrowUp", bounds)).toEqual({
      year: 1926,
      month: 2,
    });
  });
});

describe("pasting bullets", () => {
  it("drops list markers and empty lines", () => {
    expect(
      toBulletLines(
        "• Shipped the app\n- Cut churn\n\n* Hired 3\n1. Led\n2) Ran",
      ),
    ).toEqual(["Shipped the app", "Cut churn", "Hired 3", "Led", "Ran"]);
  });

  it("keeps a hyphen that isn't a list marker", () => {
    expect(toBulletLines("Built a real-time dashboard")).toEqual([
      "Built a real-time dashboard",
    ]);
  });

  it("adds the pasted lines after a filled bullet", () => {
    const result = pasteBullets(
      ["Led the redesign", "Last"],
      0,
      { before: "Led the redesign", after: "" },
      toBulletLines("\n• Shipped the app\n- Cut churn"),
    );
    expect(result).toEqual({
      items: ["Led the redesign", "Shipped the app", "Cut churn", "Last"],
      lastIndex: 2,
    });
  });

  it("fills an empty bullet with the first pasted line", () => {
    expect(
      pasteBullets([""], 0, { before: "", after: "" }, ["One", "Two"]),
    ).toEqual({ items: ["One", "Two"], lastIndex: 1 });
  });

  it("keeps the text after the caret on the last pasted bullet", () => {
    expect(
      pasteBullets(["ab"], 0, { before: "a", after: "b" }, ["x", "y"]).items,
    ).toEqual(["ax", "yb"]);
  });

  it("joins pasted formatting without merging the marks", () => {
    expect(
      pasteBullets(["**Led**"], 0, { before: "**Led**", after: "" }, [
        "**fast**",
      ]).items,
    ).toEqual(["**Led**", "**fast**"]);
    expect(
      pasteBullets([""], 0, { before: "**Led**", after: "" }, [" *fast*"])
        .items,
    ).toEqual(["**Led**", " *fast*"]);
    expect(
      pasteBullets(["x"], 0, { before: "", after: "**team**" }, ["*Led* the "])
        .items,
    ).toEqual(["*Led* the **team**"]);
  });
});

describe("keywords", () => {
  it("ignores case-insensitive duplicates and keeps the first spelling", () => {
    expect(
      addKeywords(["React"], ["react", "REACT", " Vue ", "vue", ""]),
    ).toEqual(["React", "Vue"]);
  });

  it.each([
    ["an edit in place", 1, "Redis", ["Go", "Redis", "SQL"], 1],
    ["a comma split in place", 1, "Rust, Zig", ["Go", "Rust", "Zig", "SQL"], 2],
    ["a repeat of another keyword", 1, " sql ", ["Go", "SQL"], 0],
    ["a cleared keyword", 1, "  ", ["Go", "SQL"], 0],
    ["a new case of itself", 1, "RUST", ["Go", "RUST", "SQL"], 1],
    [
      "a split with a repeat",
      0,
      "Go, sql, Kotlin",
      ["Go", "Kotlin", "Rust", "SQL"],
      2,
    ],
  ])("replaces with %s", (_, index, text, items, count) => {
    expect(replaceKeyword(["Go", "Rust", "SQL"], index, text)).toEqual({
      items,
      count,
    });
  });
});

describe("yearPageStart", () => {
  it.each([
    [2026, 2015],
    [2015, 2015],
    [2014, 2003],
    [2027, 2027],
    [2038, 2027],
    [1926, 1919],
  ])("puts %i on the page starting at %i", (year, start) => {
    expect(yearPageStart(year, 2026)).toBe(start);
  });
});

describe("moveYear", () => {
  const bounds = { anchorYear: 2026, minYear: 1926, maxYear: 2026 };

  it.each([
    [2020, "ArrowRight", 2021],
    [2020, "ArrowLeft", 2019],
    [2020, "ArrowDown", 2023],
    [2020, "ArrowUp", 2017],
    [2015, "ArrowLeft", 2014],
    [2016, "ArrowUp", 2013],
    [2020, "Home", 2015],
    [2020, "End", 2026],
    [2026, "ArrowRight", 2026],
    [2025, "ArrowDown", 2026],
    [1927, "ArrowUp", 1926],
    [2020, "Tab", undefined],
  ])("%i %s", (year, key, expected) => {
    expect(moveYear(year, key, bounds)).toBe(expected);
  });
});

function leave(value: unknown, transform?: (text: string) => string) {
  const field = {
    state: { value },
    handleChange(next: string | undefined) {
      field.state.value = next;
      writes += 1;
    },
  };
  let writes = 0;
  commitIfChanged(field, transform);
  return { value: field.state.value, writes };
}

describe("commitIfChanged", () => {
  it.each([
    ["  Ana  ", "Ana", 1],
    ["Ana", "Ana", 0],
    ["   ", undefined, 1],
    ["", undefined, 1],
    [undefined, undefined, 0],
  ])("%j becomes %j", (value, expected, writes) => {
    expect(leave(value)).toEqual({ value: expected, writes });
  });

  it.each([42, { city: "Madrid" }, null, true])(
    "keeps %j as stored",
    (value) => {
      expect(leave(value)).toEqual({ value, writes: 0 });
    },
  );

  it("applies the transform to edited text only", () => {
    expect(leave(" example.com ", withHttps).value).toBe("https://example.com");
    expect(leave("   ", withHttps).value).toBeUndefined();
    expect(leave(42, withHttps)).toEqual({ value: 42, writes: 0 });
  });
});

describe("values of the wrong type in lists", () => {
  const items: string[] = JSON.parse('["Lead", 5, {}, null, "  ", ""]');

  it("titles an entry with numbers as typed", () => {
    expect(entryTitle([42, " Acme "], "Untitled")).toBe(
      ["42", "Acme"].join(ENTRY_TITLE_SEPARATOR),
    );
    expect(entryTitle([{}, null], "Untitled")).toBe("Untitled");
  });

  it("drops only blank text bullets", () => {
    expect(tidyBullets(items)).toEqual(["Lead", 5, {}, null]);
  });

  it("adds keywords next to items of the wrong type, keeping them", () => {
    const keywords: string[] = JSON.parse('[1, {}, "Git"]');
    expect(addKeywords(keywords, ["1", "git", "Docker"])).toEqual([
      1,
      {},
      "Git",
      "Docker",
    ]);
    expect(replaceKeyword(keywords, 2, "Git, Docker")).toEqual({
      items: [1, {}, "Git", "Docker"],
      count: 2,
    });
  });
});

describe("list keys", () => {
  it.each([
    [0, 2, ["b", "c", "a", "d"]],
    [3, 1, ["a", "d", "b", "c"]],
    [1, 0, ["b", "a", "c", "d"]],
    [2, 3, ["a", "b", "d", "c"]],
    [1, 1, ["a", "b", "c", "d"]],
    [0, 9, ["a", "b", "c", "d"]],
  ])("moves index %i to %i", (from, to, expected) => {
    const items = ["a", "b", "c", "d"];
    expect(moveItem(items, from, to)).toEqual(expected);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });

  it("inserts items at the start, middle and end", () => {
    expect(insertItems(["a", "b"], 0, ["x"])).toEqual(["x", "a", "b"]);
    expect(insertItems(["a", "b"], 1, ["x", "y"])).toEqual([
      "a",
      "x",
      "y",
      "b",
    ]);
    expect(insertItems(["a", "b"], 2, [])).toEqual(["a", "b"]);
  });

  it("removes only the given index", () => {
    expect(removeItem(["a", "b", "c"], 0)).toEqual(["b", "c"]);
    expect(removeItem(["a", "b", "c"], 5)).toEqual(["a", "b", "c"]);
  });

  it("never repeats a key", () => {
    const keys = [...createKeys(3), ...createKeys(3)];
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("keeps keys that match the list and replaces keys that don't", () => {
    const keys = createKeys(2);
    expect(syncKeys(keys, 2)).toBe(keys);
    const replaced = syncKeys(keys, 3);
    expect(replaced).toHaveLength(3);
    expect(replaced.some((key) => keys.includes(key))).toBe(false);
  });
});

describe("form_warning_count", () => {
  it.each([
    [0, "0 warnings"],
    [1, "1 warning"],
    [2, "2 warnings"],
  ])("writes %i as %s", (count, text) => {
    expect(m.form_warning_count({ count })).toBe(text);
  });
});

describe("stepStatuses", () => {
  it("counts warnings per step", () => {
    const statuses = statusesOf(
      { basics: { name: "Ana Torres", summary: "Engineer." }, work: [{}] },
      [
        warningAt(["basics", "email"]),
        warningAt(["basics", "summary"]),
        warningAt(["basics", "summary"]),
      ],
    );
    expect(statuses.personal).toEqual({ warnings: 1, gain: 20 });
    expect(statuses.summary).toEqual({ warnings: 2, gain: 0 });
    expect(statuses.work).toEqual({ warnings: 0, gain: 25 });
  });

  it("counts warnings for data without a step under personal details", () => {
    const statuses = statusesOf({ basics: { name: "Ana Torres" } }, [
      warningAt(["volunteer", 0, "startDate"]),
      warningAt(["meta"]),
    ]);
    expect(statuses.personal).toEqual({ warnings: 2, gain: 20 });
  });

  it("leaves the add-section step without marks", () => {
    const resume = fixtures["/tests/fixtures/senior.json"];
    expect(resume).toBeDefined();
    expect(statusesOf(resume ?? {}, []).add).toEqual({
      warnings: 0,
      gain: 0,
    });
  });
});

function steps(
  addedSections: Settings["addedSections"],
  sections = DEFAULT_SETTINGS.sections,
) {
  return shownSteps({ sections, addedSections });
}

describe("shownSteps", () => {
  it("shows Work and Education by default, then the Add page and Finish", () => {
    expect(steps(DEFAULT_SETTINGS.addedSections)).toEqual([
      "personal",
      "summary",
      "skills",
      "work",
      "education",
      "add",
      "finish",
    ]);
  });

  it("shows only the fixed steps when nothing is added", () => {
    expect(steps([])).toEqual([
      "personal",
      "summary",
      "skills",
      "add",
      "finish",
    ]);
  });

  it("puts Work back in its place when it's added again", () => {
    const settings = withAddedSection(
      withoutSection(DEFAULT_SETTINGS, "work"),
      "work",
    );
    expect(steps(settings.addedSections, settings.sections)).toEqual([
      "personal",
      "summary",
      "skills",
      "work",
      "education",
      "add",
      "finish",
    ]);
  });

  it("puts Languages before a section added after it", () => {
    const settings = withAddedSection(
      withAddedSection(withoutSection(DEFAULT_SETTINGS, "work"), "languages"),
      "work",
    );
    expect(steps(settings.addedSections, settings.sections)).toEqual([
      "personal",
      "summary",
      "skills",
      "languages",
      "work",
      "education",
      "add",
      "finish",
    ]);
  });

  it("follows the CV order and puts Languages where it was added", () => {
    const sections: Settings["sections"] = [
      { id: "summary", visible: true },
      { id: "education", visible: false },
      { id: "skills", visible: true },
      { id: "experience", visible: true },
      { id: "projects", visible: true },
      { id: "certificates", visible: true },
    ];
    expect(
      steps(["work", "education", "certificates", "languages"], sections),
    ).toEqual([
      "personal",
      "summary",
      "education",
      "skills",
      "work",
      "certificates",
      "languages",
      "add",
      "finish",
    ]);
    expect(
      steps(["work", "education", "languages", "certificates"], sections),
    ).toEqual([
      "personal",
      "summary",
      "education",
      "skills",
      "work",
      "languages",
      "certificates",
      "add",
      "finish",
    ]);
  });

  it("puts Languages last when added after every other section", () => {
    const settings = withAddedSection(
      withAddedSection(DEFAULT_SETTINGS, "projects"),
      "languages",
    );
    expect(steps(settings.addedSections, settings.sections)).toEqual([
      "personal",
      "summary",
      "skills",
      "work",
      "education",
      "projects",
      "languages",
      "add",
      "finish",
    ]);
  });

  it("drops the Add page once every optional section is added", () => {
    expect(steps([...OPTIONAL_SECTION_IDS])).not.toContain("add");
  });

  it("ends with Finish after the last section once nothing is left to add", () => {
    expect(steps([...OPTIONAL_SECTION_IDS]).slice(-2)).toEqual([
      "certificates",
      "finish",
    ]);
  });
});

describe("entryYears", () => {
  it.each([
    ["2025-05", "2026-04", "2025 – 2026"],
    ["2025", "", "2025 – Present"],
    ["2025-05-01", undefined, "2025 – Present"],
    ["", "2020", "2020"],
    [undefined, undefined, ""],
    ["Spring 2020", "", "Spring 2020 – Present"],
  ])("%j to %j reads %j", (start, end, years) => {
    expect(entryYears(start, end, "Present")).toBe(years);
  });
});

describe("warning index", () => {
  it("counts the warnings inside one entry", () => {
    const { byStep } = indexWarnings(
      [
        warningAt(["work", 0, "startDate"]),
        warningAt(["work", 1, "endDate"]),
        warningAt(["work", 1, "url"]),
        warningAt(["education", 1, "endDate"]),
        warningAt(["work"]),
      ],
      {},
    );
    expect(byStep.work.byEntry[1]).toBe(2);
    expect(byStep.work.byEntry[0]).toBe(1);
    expect(byStep.work.count).toBe(4);
    expect(byStep.projects.byEntry[0]).toBeUndefined();
  });

  it("lists under the section only the warnings no field shows", () => {
    const resume: Resume = {
      work: [{ type: CAREER_BREAK_TYPE, position: "Engineer" }],
    };
    const volunteer = warningAt(["volunteer", 0, "startDate"]);
    const position = warningAt(["work", 0, "position"]);
    const startDate = warningAt(["work", 0, "startDate"]);
    const { byStep } = indexWarnings([volunteer, position, startDate], resume);

    expect(byStep.personal).toEqual({
      count: 1,
      section: [volunteer],
      byEntry: { 0: 1 },
    });
    expect(byStep.work.section).toEqual([position]);
    expect(byStep.work.byEntry[0]).toBe(2);
    expect(byStep.work.count).toBe(2);
  });

  it("is the validator's form error, without a fields key", () => {
    const result = resumeWarningsValidator({
      value: { basics: { email: "not-an-email" } },
    });
    expect(isWarningIndex(result?.form)).toBe(true);
    expect(result?.form).not.toHaveProperty("fields");
    expect(result?.form.byStep.personal.count).toBe(1);
    expect(result?.form.byStep.personal.section).toEqual([]);
  });
});
