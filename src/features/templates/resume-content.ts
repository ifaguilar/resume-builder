import type { CvLanguage, CvWords } from "#/features/languages/constants";
import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { employmentTypeLabel } from "#/features/languages/employment-type";
import { formatLanguageScale } from "#/features/languages/language-scale";
import { isCareerBreak } from "#/features/resume/career-break";
import type { CvSectionId } from "#/features/resume/constants";
import { parseInline } from "#/features/resume/inline-markdown";
import { parseBlocks } from "#/features/resume/markdown-blocks";
import type { RichBlock } from "#/features/resume/markdown-blocks";
import type { Resume } from "#/features/resume/resume-schema";
import { plainText } from "#/features/resume/rich-text";
import type { RichText } from "#/features/resume/rich-text";
import type { Settings } from "#/features/resume/settings-schema";
import { cleanText, entriesOf } from "#/features/resume/stored-value";
import {
  ASIDE_SEPARATOR,
  LIST_SEPARATOR,
  TEL_PREFIX,
} from "#/features/templates/constants";
import {
  cleanList,
  displayUrl,
  formatDate,
  formatDateRange,
  formatList,
  formatPlace,
  formatYear,
  mailHref,
  webHref,
} from "#/features/templates/format";
import { isRecord } from "#/shared/lib/is-record";

const PHONE_LINK_JUNK = /[^\d+]/g;

export type LinkedText = { text: string; href?: string };

export type LabeledItem = { label: string; value: string };

export type EntryContent = {
  title: string;
  date: string;
  subtitle: RichText;
  details?: RichBlock[];
  aside?: LinkedText;
  highlights: RichText[];
};

export type CertificateLine = {
  name: LinkedText;
  issuer: string;
  date: string;
};

type EntrySectionId = Extract<
  CvSectionId,
  "experience" | "projects" | "education"
>;

export type ResumeSection =
  | { id: "summary"; title: string; blocks: RichBlock[] }
  | { id: "skills"; title: string; items: LabeledItem[] }
  | { id: EntrySectionId; title: string; entries: EntryContent[] }
  | { id: "certificates"; title: string; lines: CertificateLine[] };

export type ResumeHeader = {
  name: string;
  label: string;
  contacts: LinkedText[];
};

export type ResumeContent = {
  language: CvLanguage;
  header: ResumeHeader;
  sections: ResumeSection[];
};

function basicsOf(resume: Resume): NonNullable<Resume["basics"]> {
  return isRecord(resume.basics) ? resume.basics : {};
}

function header(resume: Resume, words: CvWords): ResumeHeader {
  const basics = basicsOf(resume);
  const place = formatPlace(basics.location, words.locale);
  const phone = cleanText(basics.phone);
  const email = cleanText(basics.email);
  const website = cleanText(basics.url);
  const profileUrls = entriesOf(basics.profiles)
    .map((profile) => cleanText(profile.url))
    .filter((url) => url !== "");

  const contacts: LinkedText[] = [];
  if (place) {
    contacts.push({ text: place });
  }
  if (phone) {
    contacts.push({
      text: phone,
      href: TEL_PREFIX + phone.replace(PHONE_LINK_JUNK, ""),
    });
  }
  if (email) {
    contacts.push({ text: email, href: mailHref(email) });
  }
  for (const url of website ? [website, ...profileUrls] : profileUrls) {
    contacts.push({ text: displayUrl(url), href: webHref(url) });
  }

  return {
    name: cleanText(basics.name),
    label: cleanText(basics.label),
    contacts,
  };
}

function markdownList(items: unknown): RichText[] {
  return cleanList(items)
    .map(parseInline)
    .filter((runs) => runs.length > 0);
}

function hasContent(entry: EntryContent): boolean {
  return Boolean(
    entry.title ||
    entry.date ||
    entry.subtitle.length > 0 ||
    (entry.details?.length ?? 0) > 0 ||
    entry.aside ||
    entry.highlights.length > 0,
  );
}

function descriptionParts(markdown: string): {
  subtitle: RichText;
  details: RichBlock[];
} {
  const [first, ...rest] = parseBlocks(markdown);
  if (first?.kind === "paragraph") {
    return { subtitle: first.text, details: rest };
  }
  return { subtitle: [], details: first ? [first, ...rest] : [] };
}

function entrySection(
  id: EntrySectionId,
  title: string,
  entries: EntryContent[],
): ResumeSection | null {
  const filled = entries.filter(hasContent);
  return filled.length === 0 ? null : { id, title, entries: filled };
}

function summary(resume: Resume, title: string): ResumeSection | null {
  const blocks = parseBlocks(cleanText(basicsOf(resume).summary));
  return blocks.length > 0 ? { id: "summary", title, blocks } : null;
}

function skills(
  resume: Resume,
  title: string,
  words: CvWords,
): ResumeSection | null {
  const items = entriesOf(resume.skills)
    .map((skill) => ({
      label: cleanText(skill.name),
      value: formatList(skill.keywords),
    }))
    .filter((item) => item.label || item.value);
  const languages = entriesOf(resume.languages)
    .map((entry) => {
      const language = cleanText(entry.language);
      const level = [cleanText(entry.fluency), formatLanguageScale(entry.scale)]
        .filter((part) => part !== "")
        .join(LIST_SEPARATOR);
      return language && level ? `${language} (${level})` : language;
    })
    .filter((language) => language !== "")
    .join(LIST_SEPARATOR);
  if (languages) {
    items.push({ label: words.languagesLabel, value: languages });
  }

  return items.length === 0 ? null : { id: "skills", title, items };
}

function experience(
  resume: Resume,
  title: string,
  words: CvWords,
): ResumeSection | null {
  return entrySection(
    "experience",
    title,
    entriesOf(resume.work).map((work) => {
      const date = formatDateRange(work.startDate, work.endDate, words);
      const highlights = markdownList(work.highlights);
      if (isCareerBreak(work)) {
        return {
          title: words.careerBreak,
          date,
          subtitle: parseInline(cleanText(work.summary)),
          highlights,
        };
      }
      const aside = [
        employmentTypeLabel(work.type, words),
        formatPlace(work.location, words.locale),
      ]
        .filter((part) => part !== "")
        .join(ASIDE_SEPARATOR);
      return {
        title: cleanText(work.position),
        date,
        subtitle: plainText(cleanText(work.name)),
        aside: aside ? { text: aside } : undefined,
        highlights,
      };
    }),
  );
}

function projects(
  resume: Resume,
  title: string,
  words: CvWords,
): ResumeSection | null {
  return entrySection(
    "projects",
    title,
    entriesOf(resume.projects).map((project) => {
      const url = cleanText(project.url);
      const { subtitle, details } = descriptionParts(
        cleanText(project.description),
      );
      return {
        title: cleanText(project.name),
        date: formatDateRange(project.startDate, project.endDate, words),
        subtitle,
        details,
        aside: url ? { text: displayUrl(url), href: webHref(url) } : undefined,
        highlights: markdownList(project.highlights),
      };
    }),
  );
}

function education(
  resume: Resume,
  title: string,
  words: CvWords,
): ResumeSection | null {
  return entrySection(
    "education",
    title,
    entriesOf(resume.education).map((entry) => ({
      title: [cleanText(entry.studyType), cleanText(entry.area)]
        .filter((part) => part !== "")
        .join(words.degreeAreaJoiner),
      date: formatYear(entry.endDate),
      subtitle: plainText(cleanText(entry.institution)),
      highlights: [],
    })),
  );
}

function certificates(
  resume: Resume,
  title: string,
  words: CvWords,
): ResumeSection | null {
  const lines = entriesOf(resume.certificates)
    .map((certificate): CertificateLine => {
      const url = cleanText(certificate.url);
      return {
        name: { text: cleanText(certificate.name), href: webHref(url) },
        issuer: cleanText(certificate.issuer),
        date: formatDate(certificate.date, words.locale),
      };
    })
    .filter((line) => line.name.text || line.issuer || line.date);
  return lines.length === 0 ? null : { id: "certificates", title, lines };
}

const SECTION_BUILDERS = {
  summary,
  skills,
  experience,
  projects,
  education,
  certificates,
} satisfies Record<
  CvSectionId,
  (resume: Resume, title: string, words: CvWords) => ResumeSection | null
>;

export function resumeContent(
  resume: Resume,
  settings: Settings,
): ResumeContent {
  const language = cvLanguage(resume);
  const words = cvWords(language);
  return {
    language,
    header: header(resume, words),
    sections: settings.sections
      .filter((section) => section.visible)
      .map((section) =>
        SECTION_BUILDERS[section.id](
          resume,
          section.title ?? words.sectionTitles[section.id],
          words,
        ),
      )
      .filter((section) => section !== null),
  };
}
