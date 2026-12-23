import { Header } from "#/features/templates/primitives/header";
import {
  Section,
  SectionHeading,
} from "#/features/templates/primitives/section";
import { SectionBody } from "#/features/templates/primitives/section-body";
import { TemplatePage } from "#/features/templates/primitives/template-page";
import { resumeContent } from "#/features/templates/resume-content";
import type { TemplateProps } from "#/features/templates/template-theme";

export function DefaultTemplate({ resume, settings }: TemplateProps) {
  const content = resumeContent(resume, settings);
  return (
    <TemplatePage content={content} pageSize={settings.pageSize}>
      <Header header={content.header} />
      {content.sections.map((section) => (
        <Section key={section.id}>
          <SectionBody
            section={section}
            heading={<SectionHeading title={section.title} />}
          />
        </Section>
      ))}
    </TemplatePage>
  );
}
