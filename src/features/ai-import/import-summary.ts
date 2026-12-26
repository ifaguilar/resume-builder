import type { ImportedCv } from "#/features/ai-import/import-cv";
import type { CvLanguage } from "#/features/languages/constants";
import { cvWords } from "#/features/languages/cv-language";
import { cleanText } from "#/features/resume/stored-value";

export type ImportSummary = {
  name: string;
  sections: { title: string; count: number }[];
  toCheck: number;
  notImported: number;
  scan: boolean;
};

export function importSummary(
  { resume, pdf, facts }: ImportedCv,
  uiLanguage: CvLanguage,
): ImportSummary {
  const { sectionTitles, languagesLabel } = cvWords(uiLanguage);
  const { basics, work, projects, education, skills, languages, certificates } =
    resume;
  const keywords = skills?.flatMap((group) => group.keywords ?? []);
  const sections = [
    {
      title: sectionTitles.summary,
      count: cleanText(basics?.summary) === "" ? 0 : 1,
    },
    { title: sectionTitles.experience, count: work?.length },
    { title: sectionTitles.projects, count: projects?.length },
    { title: sectionTitles.education, count: education?.length },
    { title: sectionTitles.skills, count: keywords?.length },
    { title: languagesLabel, count: languages?.length },
    { title: sectionTitles.certificates, count: certificates?.length },
  ];
  return {
    name: cleanText(basics?.name),
    sections: sections.flatMap(({ title, count }) =>
      count ? [{ title, count }] : [],
    ),
    toCheck: facts.checks.filter(({ reason }) => reason !== undefined).length,
    notImported: facts.unusedLines.length,
    scan: pdf.lines.length === 0,
  };
}
