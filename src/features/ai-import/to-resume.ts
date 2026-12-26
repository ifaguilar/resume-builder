import type { AiResume } from "#/features/ai-import/ai-resume-schema";
import {
  COUNTRY_ALIASES,
  PRESENT_WORDS,
} from "#/features/fact-check/constants";
import { readDates } from "#/features/fact-check/source-dates";
import { CV_LANGUAGES, CV_WORDS } from "#/features/languages/constants";
import { listCountries } from "#/features/languages/countries";
import { employmentTypeValue } from "#/features/languages/employment-type";
import { cefrLevel } from "#/features/languages/language-scale";
import {
  CAREER_BREAK_TYPE,
  CEFR_FRAMEWORK,
  DATE_PART_SEPARATOR,
} from "#/features/resume/constants";
import { serializeInline } from "#/features/resume/inline-markdown";
import type { Resume } from "#/features/resume/resume-schema";
import { plainText } from "#/features/resume/rich-text";
import { withHttps } from "#/features/resume/with-https";

type Written = string | null;
type WrittenScale = AiResume["languages"][number]["scale"];

const PRESENT = new RegExp(`(?<!\\p{L})(?:${PRESENT_WORDS})$`, "iu");
const MONTH_DIGITS = 2;

function textOf(written: Written): string | undefined {
  return written?.trim() || undefined;
}

function textsOf(items: string[]): string[] {
  return items.map((item) => item.trim()).filter((item) => item !== "");
}

function markdownOf(written: Written): string | undefined {
  const text = textOf(written);
  return text && serializeInline(plainText(text));
}

function highlightsOf(items: string[]): string[] {
  return textsOf(items).map((item) => serializeInline(plainText(item)));
}

function linkOf(written: Written): string | undefined {
  const text = textOf(written);
  return text && withHttps(text);
}

function dateOf(written: Written): string | undefined {
  const text = textOf(written);
  if (text === undefined) {
    return undefined;
  }
  const [date, ...others] = readDates(text);
  if (date === undefined && PRESENT.test(text)) {
    return undefined;
  }
  if (date === undefined || others.length > 0 || date.months.length > 1) {
    return text;
  }
  return [
    String(date.year),
    ...date.months.map((month) => String(month).padStart(MONTH_DIGITS, "0")),
  ].join(DATE_PART_SEPARATOR);
}

function countryOf(written: Written): string | undefined {
  const text = textOf(written);
  const wanted = text?.toLowerCase();
  const country = CV_LANGUAGES.flatMap(listCountries).find(({ code, name }) =>
    [code, name, ...(COUNTRY_ALIASES[code] ?? [])].some(
      (known) => known.toLowerCase() === wanted,
    ),
  );
  return country?.code ?? text;
}

function jobTypeOf(written: Written): string | undefined {
  const text = textOf(written);
  if (text === undefined) {
    return undefined;
  }
  const types = CV_LANGUAGES.map((language) => {
    const words = CV_WORDS[language];
    return text.toLowerCase() === words.careerBreak.toLowerCase()
      ? CAREER_BREAK_TYPE
      : employmentTypeValue(text, words);
  });
  return types.find((type) => type !== text) ?? text;
}

function scaleOf({ framework, level }: WrittenScale) {
  const cefr = cefrLevel({ level });
  if (cefr !== undefined) {
    return { framework: CEFR_FRAMEWORK, level: cefr };
  }
  return textOf(level) === undefined
    ? undefined
    : { framework: textOf(framework), level: textOf(level) };
}

export function toResume(answer: AiResume): Resume {
  const { basics } = answer;
  return {
    basics: {
      name: textOf(basics.name),
      label: textOf(basics.label),
      email: textOf(basics.email),
      phone: textOf(basics.phone),
      url: linkOf(basics.url),
      summary: markdownOf(basics.summary),
      location: {
        city: textOf(basics.location.city),
        region: textOf(basics.location.region),
        countryCode: countryOf(basics.location.countryCode),
      },
      profiles: basics.profiles.map(({ network, url }) => ({
        network: textOf(network),
        url: linkOf(url),
      })),
    },
    work: answer.work.map((job) => ({
      position: textOf(job.position),
      name: textOf(job.name),
      type: jobTypeOf(job.type),
      location: textOf(job.location),
      startDate: dateOf(job.startDate),
      endDate: dateOf(job.endDate),
      highlights: highlightsOf(job.highlights),
    })),
    education: answer.education.map((entry) => ({
      institution: textOf(entry.institution),
      studyType: textOf(entry.studyType),
      area: textOf(entry.area),
      endDate: dateOf(entry.endDate),
    })),
    skills: answer.skills.map(({ name, keywords }) => ({
      name: textOf(name),
      keywords: textsOf(keywords),
    })),
    projects: answer.projects.map((project) => ({
      name: textOf(project.name),
      description: markdownOf(project.description),
      url: linkOf(project.url),
      startDate: dateOf(project.startDate),
      endDate: dateOf(project.endDate),
      highlights: highlightsOf(project.highlights),
      keywords: textsOf(project.keywords),
    })),
    languages: answer.languages.map(({ language, fluency, scale }) => ({
      language: textOf(language),
      fluency: textOf(fluency),
      scale: scaleOf(scale),
    })),
    certificates: answer.certificates.map((certificate) => ({
      name: textOf(certificate.name),
      issuer: textOf(certificate.issuer),
      date: dateOf(certificate.date),
      url: linkOf(certificate.url),
    })),
    meta: {
      language: CV_LANGUAGES.find((item) => item === answer.meta.language),
    },
  };
}
