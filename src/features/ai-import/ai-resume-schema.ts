import { z } from "zod";

const text = z.string().nullable();
const texts = z.array(z.string());

const startDate = text.describe(
  "The first date of a range, as written. Null when there is only one date.",
);
const endDate = text.describe(
  'The last date of a range, or the only date, as written. For something current, the word used, such as "Present".',
);
const highlights = texts.describe(
  "One item per bullet, or per paragraph when there are no bullets. Empty when there is only a heading.",
);

export const aiResumeSchema = z.strictObject({
  basics: z.strictObject({
    name: text.describe("The person's full name."),
    label: text.describe(
      "The professional title shown with the name, not the title of a job in the list.",
    ),
    email: text,
    phone: text,
    url: text.describe("The person's own website. Profiles go in profiles."),
    summary: text.describe("The introduction or profile text."),
    location: z.strictObject({
      city: text,
      region: text.describe("The state, province or region."),
      countryCode: text.describe(
        "The country as written, whether a name or a code. Never turn one into the other, or work it out from the city.",
      ),
    }),
    profiles: z.array(
      z.strictObject({
        network: text.describe("The site's name, such as LinkedIn or GitHub."),
        url: text.describe("The profile's address."),
      }),
    ),
  }),
  work: z.array(
    z.strictObject({
      position: text.describe("The job title."),
      name: text.describe(
        "The employer. Repeat it for each job when several are listed under one employer.",
      ),
      type: text.describe(
        "The kind of job, such as full-time, freelance or career break, only if the CV states it.",
      ),
      location: text.describe("Where the job was, as written."),
      highlights,
      startDate,
      endDate,
    }),
  ),
  education: z.array(
    z.strictObject({
      institution: text.describe("The school or university."),
      studyType: text.describe(
        "The degree or qualification, without its subject.",
      ),
      area: text.describe("The subject, without the degree."),
      endDate,
    }),
  ),
  skills: z.array(
    z.strictObject({
      keywords: texts.describe("One skill per item."),
      name: text.describe(
        "The heading of this group of skills. Null when the skills have no heading of their own.",
      ),
    }),
  ),
  projects: z.array(
    z.strictObject({
      name: text,
      description: text.describe("The text that isn't a bullet."),
      highlights: texts.describe("One item per bullet."),
      keywords: texts.describe("The tools or skills listed for the project."),
      url: text,
      startDate,
      endDate,
    }),
  ),
  languages: z.array(
    z.strictObject({
      language: text.describe("The language's name, as written."),
      fluency: text.describe(
        "The level in words, such as Fluent or Native. A level such as B2 goes in scale.",
      ),
      scale: z.strictObject({
        framework: text.describe(
          "The scale's name, such as CEFR or JLPT, only if the CV states it.",
        ),
        level: text.describe("The level on that scale, such as B2 or N2."),
      }),
    }),
  ),
  certificates: z.array(
    z.strictObject({
      name: text,
      issuer: text.describe("The organization that gave the certificate."),
      date: text.describe("The date it was given, as written."),
      url: text,
    }),
  ),
  meta: z.strictObject({
    language: text.describe(
      "The language the CV is written in: en, es, fr or de, otherwise null.",
    ),
  }),
});

export type AiResume = z.infer<typeof aiResumeSchema>;
