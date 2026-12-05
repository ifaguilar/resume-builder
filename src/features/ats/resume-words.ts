import { toWords } from "#/features/ats/extract-text";
import type { RichBlock } from "#/features/resume/markdown-blocks";
import type { Resume } from "#/features/resume/resume-schema";
import { richTextString } from "#/features/resume/rich-text";
import type { Settings } from "#/features/resume/settings-schema";
import {
  CONTACT_SEPARATOR,
  LABEL_SUFFIX,
} from "#/features/templates/constants";
import { resumeContent } from "#/features/templates/resume-content";
import type { ResumeSection } from "#/features/templates/resume-content";

function blockTexts(blocks: readonly RichBlock[]): string[] {
  return blocks.flatMap((block) =>
    block.kind === "paragraph"
      ? [richTextString(block.text)]
      : block.items.map(richTextString),
  );
}

function labeled(label: string, value: string): string {
  if (!label) {
    return value;
  }
  return value ? label + LABEL_SUFFIX + value : label;
}

function sectionTexts(section: ResumeSection): string[] {
  switch (section.id) {
    case "summary":
      return blockTexts(section.blocks);
    case "skills":
      return section.items.map((item) => labeled(item.label, item.value));
    case "certificates":
      return section.lines.flatMap((line) => [
        line.name.text,
        line.name.text && line.issuer ? CONTACT_SEPARATOR : "",
        line.issuer,
        line.date,
      ]);
    default:
      return section.entries.flatMap((entry) => [
        entry.title,
        entry.date,
        richTextString(entry.subtitle),
        ...blockTexts(entry.details ?? []),
        entry.aside?.text ?? "",
        ...entry.highlights.map(richTextString),
      ]);
  }
}

export function expectedWords(resume: Resume, settings: Settings): string[] {
  const { header, sections } = resumeContent(resume, settings);
  return [
    header.name,
    header.label,
    ...header.contacts.map((contact) => contact.text),
    ...sections.flatMap((section) =>
      [section.title.toUpperCase()].concat(sectionTexts(section)),
    ),
  ].flatMap(toWords);
}
