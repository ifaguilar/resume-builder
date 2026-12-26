import type { AiResume } from "#/features/ai-import/ai-resume-schema";
import type { Resume } from "#/features/resume/resume-schema";

const NOTHING = {
  basics: {
    name: null,
    label: null,
    email: null,
    phone: null,
    url: null,
    summary: null,
    location: { city: null, region: null, countryCode: null },
    profiles: [],
  },
  work: [],
  education: [],
  skills: [],
  projects: [],
  languages: [],
  certificates: [],
  meta: { language: null },
} satisfies AiResume;

const JOB = {
  position: "Developer",
  name: "Acme",
  type: null,
  location: null,
  highlights: [],
  startDate: null,
  endDate: null,
} satisfies AiResume["work"][number];

export function answerWith(fields: Partial<AiResume>): AiResume {
  return { ...NOTHING, ...fields };
}

export function answerWithJob(
  fields: Partial<AiResume["work"][number]>,
): AiResume {
  return answerWith({ work: [{ ...JOB, ...fields }] });
}

function written(text: string | undefined): string | null {
  return text ? text.replaceAll("**", "") : null;
}

function writtenDate(date: string | undefined): string | null {
  return date?.includes("-")
    ? Temporal.PlainDate.from(`${date}-01`).toLocaleString("es", {
        month: "long",
        year: "numeric",
      })
    : written(date);
}

function writtenLink(url: string | undefined): string | null {
  return written(url?.replace("https://", ""));
}

function writtenList(items: string[] | undefined): string[] {
  return (items ?? []).map((item) => item.replaceAll("**", ""));
}

export function answerFor(resume: Resume): AiResume {
  const { basics } = resume;
  return {
    basics: {
      name: written(basics?.name),
      label: written(basics?.label),
      email: written(basics?.email),
      phone: written(basics?.phone),
      url: writtenLink(basics?.url),
      summary: written(basics?.summary),
      location: {
        city: written(basics?.location?.city),
        region: written(basics?.location?.region),
        countryCode: written(basics?.location?.countryCode),
      },
      profiles: (basics?.profiles ?? []).map(({ network, url }) => ({
        network: written(network),
        url: writtenLink(url),
      })),
    },
    work: (resume.work ?? []).map((job) => ({
      position: written(job.position),
      name: written(job.name),
      type: written(job.type),
      location: typeof job.location === "string" ? written(job.location) : null,
      highlights: writtenList(job.highlights),
      startDate: writtenDate(job.startDate),
      endDate: writtenDate(job.endDate) ?? "Present",
    })),
    education: (resume.education ?? []).map((entry) => ({
      institution: written(entry.institution),
      studyType: written(entry.studyType),
      area: written(entry.area),
      endDate: writtenDate(entry.endDate),
    })),
    skills: (resume.skills ?? []).map(({ name, keywords }) => ({
      keywords: writtenList(keywords),
      name: written(name),
    })),
    projects: (resume.projects ?? []).map((project) => ({
      name: written(project.name),
      description: written(project.description),
      highlights: writtenList(project.highlights),
      keywords: writtenList(project.keywords),
      url: writtenLink(project.url),
      startDate: writtenDate(project.startDate),
      endDate: writtenDate(project.endDate),
    })),
    languages: (resume.languages ?? []).map(({ language, fluency, scale }) => ({
      language: written(language),
      fluency: written(fluency),
      scale: { framework: null, level: written(scale?.level) },
    })),
    certificates: (resume.certificates ?? []).map((certificate) => ({
      name: written(certificate.name),
      issuer: written(certificate.issuer),
      date: writtenDate(certificate.date),
      url: writtenLink(certificate.url),
    })),
    meta: { language: written(resume.meta?.language) },
  };
}
