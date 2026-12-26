import { z } from "zod";

const text = z.string().nullable();
const texts = z.array(z.string());

export const aiResumeSchema = z.strictObject({
  basics: z.strictObject({
    name: text,
    label: text,
    email: text,
    phone: text,
    url: text,
    summary: text,
    location: z.strictObject({ city: text, region: text, countryCode: text }),
    profiles: z.array(z.strictObject({ network: text, url: text })),
  }),
  work: z.array(
    z.strictObject({
      position: text,
      name: text,
      type: text,
      location: text,
      highlights: texts,
      startDate: text,
      endDate: text,
    }),
  ),
  education: z.array(
    z.strictObject({
      institution: text,
      studyType: text,
      area: text,
      endDate: text,
    }),
  ),
  skills: z.array(z.strictObject({ keywords: texts, name: text })),
  projects: z.array(
    z.strictObject({
      name: text,
      description: text,
      highlights: texts,
      keywords: texts,
      url: text,
      startDate: text,
      endDate: text,
    }),
  ),
  languages: z.array(
    z.strictObject({
      language: text,
      fluency: text,
      scale: z.strictObject({ framework: text, level: text }),
    }),
  ),
  certificates: z.array(
    z.strictObject({ name: text, issuer: text, date: text, url: text }),
  ),
  meta: z.strictObject({ language: text }),
});

export type AiResume = z.infer<typeof aiResumeSchema>;
