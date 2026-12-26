import { describe, expect, it } from "vitest";
import { z } from "zod";

import { aiResumeSchema } from "#/features/ai-import/ai-resume-schema";
import type { AiResume } from "#/features/ai-import/ai-resume-schema";
import { EXAMPLES } from "#/features/ai-import/examples";
import { toResume } from "#/features/ai-import/to-resume";
import { checkFacts } from "#/features/fact-check/check-facts";
import { parseInline } from "#/features/resume/inline-markdown";
import { resumeSchema } from "#/features/resume/resume-schema";
import { richTextString } from "#/features/resume/rich-text";
import { answerFor, answerWith, answerWithJob } from "#tests/ai-answer";
import { childrenOf } from "#tests/schema-node";
import type { SchemaNode } from "#tests/schema-node";
import { pdfOf } from "#tests/source-of";
import { SOURCE_SAMPLES } from "#tests/source-samples";

const OPENAI_MAX_DEPTH = 10;

function flagsOf(answer: AiResume, ...lines: string[]) {
  return checkFacts(toResume(answer), pdfOf(...lines))
    .checks.filter(({ reason }) => reason !== undefined)
    .map(({ path, reason }) => `${path.join(".")}: ${reason}`);
}

function jobOf(fields: Parameters<typeof answerWithJob>[0]) {
  return toResume(answerWithJob(fields)).work?.[0];
}

describe("a CV read well", () => {
  it.each(SOURCE_SAMPLES)("$name has no flags", ({ resume, pdf }) => {
    const answer = aiResumeSchema.parse(answerFor(resume));
    const imported = toResume(answer);

    expect(resumeSchema.safeParse(imported).success).toBe(true);
    const { checks } = checkFacts(imported, pdf);
    expect(checks.length).toBeGreaterThan(0);
    expect(checks.filter(({ reason }) => reason !== undefined)).toEqual([]);
  });
});

describe("the examples in the instructions", () => {
  it.each(EXAMPLES)("$cv is read without flags", ({ cv, fields }) => {
    const answer = aiResumeSchema.parse(answerWith(fields));
    expect(flagsOf(answer, ...cv.split("\n"))).toEqual([]);
  });

  it("become the values a CV needs", () => {
    const [current, grouped, project, , languages] = EXAMPLES.map(
      ({ fields }) => toResume(answerWith(fields)),
    );

    expect(current?.work?.[0]?.startDate).toBe("2021-03");
    expect(current?.work?.[0]?.endDate).toBeUndefined();
    expect(grouped?.work).toMatchObject([
      { startDate: "2018-04", endDate: "2020-09" },
      { startDate: "2016", endDate: "2018-04", type: "part-time" },
    ]);
    expect(project?.projects?.[0]?.startDate).toBeUndefined();
    expect(project?.projects?.[0]?.endDate).toBe("2022");
    expect(languages?.languages?.[0]?.scale).toEqual({
      framework: "CEFR",
      level: "B2",
    });
  });
});

describe("dates", () => {
  it.each([
    ["marzo de 2021", "2021-03"],
    ["Apr '21", "2021-04"],
    ["März 2021", "2021-03"],
    ["03/2021", "2021-03"],
    ["Summer 2019", "2019"],
    ["Present", undefined],
    ["Actualidad", undefined],
    ["bis heute", undefined],
    ["04/03/2020", "04/03/2020"],
    ["2019 - 2021", "2019 - 2021"],
    ["soon", "soon"],
    ["  ", undefined],
    [null, undefined],
  ])("%o becomes %o", (written, date) => {
    expect(jobOf({ endDate: written })?.endDate).toBe(date);
  });

  it("flags a date it can't read", () => {
    expect(
      flagsOf(
        answerWithJob({ startDate: "04/03/2020", endDate: "Present" }),
        "Developer, Acme",
        "04/03/2020 - Present",
      ),
    ).toEqual(["work.0.startDate: missing"]);
  });
});

describe("project dates", () => {
  const project = {
    name: "Open Wayfinding Kit",
    description: null,
    highlights: [],
    keywords: [],
    url: null,
  };

  it.each([
    ["Feb 2021", "Present", "2021-02", undefined],
    ["Feb 2021", "Mar 2022", "2021-02", "2022-03"],
    [null, "2021", undefined, "2021"],
  ])("%o to %o are kept", (startDate, endDate, start, end) => {
    const answer = answerWith({
      projects: [{ ...project, startDate, endDate }],
    });
    const line = [startDate, endDate].filter(Boolean).join(" - ");

    expect(toResume(answer).projects?.[0]).toMatchObject({
      startDate: start,
      endDate: end,
    });
    expect(flagsOf(answer, "Projects", project.name, line)).toEqual([]);
  });

  it("are flagged when the PDF shows others", () => {
    const answer = answerWith({
      projects: [{ ...project, startDate: "Feb 2020", endDate: "Present" }],
    });
    expect(
      flagsOf(answer, "Projects", project.name, "Feb 2021 - Present"),
    ).toEqual(["projects.0.startDate: missing"]);
  });
});

describe("words with a code of ours", () => {
  it.each([
    ["España", "ES"],
    ["Alemania", "DE"],
    ["États-Unis", "US"],
    ["UK", "GB"],
    ["Atlantis", "Atlantis"],
    [null, undefined],
  ])("country %o becomes %o", (written, code) => {
    const { basics } = answerWith({});
    const location = { ...basics.location, countryCode: written };
    expect(
      toResume(answerWith({ basics: { ...basics, location } })).basics?.location
        ?.countryCode,
    ).toBe(code);
  });

  it.each([
    ["Full-time", "full-time"],
    ["Tiempo completo", "full-time"],
    ["Career break", "career-break"],
    ["Jornada completa", "Jornada completa"],
    [null, undefined],
  ])("job type %o becomes %o", (written, type) => {
    expect(jobOf({ type: written })?.type).toBe(type);
  });

  it.each([
    [
      { framework: "MCER", level: "b2" },
      { framework: "CEFR", level: "B2" },
    ],
    [
      { framework: "JLPT", level: "N2" },
      { framework: "JLPT", level: "N2" },
    ],
    [{ framework: "CEFR", level: null }, undefined],
  ])("level %o becomes %o", (scale, expected) => {
    const answer = answerWith({
      languages: [{ language: "Inglés", fluency: null, scale }],
    });
    expect(toResume(answer).languages?.[0]?.scale).toEqual(expected);
  });

  it.each([
    ["es", "es"],
    ["it", undefined],
  ])("CV language %o becomes %o", (written, language) => {
    expect(
      toResume(answerWith({ meta: { language: written } })).meta?.language,
    ).toBe(language);
  });
});

it("keeps signs as text, not as formatting", () => {
  const text = "Used **args and a 5* rating";
  const answer = answerWithJob({ highlights: [text, " "] });

  const printed = toResume(answer).work?.[0]?.highlights?.map((highlight) =>
    richTextString(parseInline(highlight)),
  );
  expect(printed).toEqual([text]);
  expect(flagsOf(answer, "Developer, Acme", text)).toEqual([]);
});

describe("an answer that breaks the instructions", () => {
  it("is flagged when it changes a number", () => {
    expect(
      flagsOf(
        answerWithJob({ highlights: ["Cut load time by 45%"] }),
        "Developer, Acme",
        "Cut load time by 40%",
      ),
    ).toEqual(["work.0.highlights.0: reworded"]);
  });

  it("is flagged when it fills a gap", () => {
    const { basics } = answerWith({});
    const answer = answerWith({
      basics: {
        ...basics,
        location: { city: "Logroño", region: null, countryCode: "España" },
      },
      languages: [
        {
          language: "Inglés",
          fluency: null,
          scale: { framework: null, level: "C1" },
        },
      ],
    });
    expect(flagsOf(answer, "Logroño", "Inglés: avanzado")).toEqual([
      "basics.location.countryCode: missing",
      "languages.0.scale.level: missing",
    ]);
  });

  it("is rejected when it adds a field", () => {
    const answer = { ...answerWith({}), note: "Hire this person" };
    expect(aiResumeSchema.safeParse(answer).success).toBe(false);
  });
});

function objectsIn(node: SchemaNode, depth = 1): [SchemaNode, number][] {
  const inside = childrenOf(node).flatMap((child) =>
    objectsIn(child, depth + 1),
  );
  return node.type === "object" ? [[node, depth], ...inside] : inside;
}

it("asks for a schema every provider accepts", () => {
  const objects = objectsIn(z.toJSONSchema(aiResumeSchema));

  expect(objects.length).toBeGreaterThan(1);
  for (const [node, depth] of objects) {
    expect(node.required).toEqual(Object.keys(node.properties ?? {}));
    expect(node.additionalProperties).toBe(false);
    expect(depth).toBeLessThanOrEqual(OPENAI_MAX_DEPTH);
  }
});
