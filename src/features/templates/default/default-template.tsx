import { Text } from "@react-pdf/renderer";

import { HEADING_LEADING } from "#/features/templates/design-tokens";
import { Header } from "#/features/templates/primitives/header";
import { Section } from "#/features/templates/primitives/section";
import { SectionBody } from "#/features/templates/primitives/section-body";
import { TemplatePage } from "#/features/templates/primitives/template-page";
import { resumeContent } from "#/features/templates/resume-content";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import type { TemplateProps } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

function SectionHeading({ title }: { title: string }) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <Text
      style={tw(
        cn(
          `mb-1 text-sm ${HEADING_LEADING} font-bold text-accent uppercase`,
          spacing === "compact" && "mb-0.5",
          spacing === "roomy" && "mb-1.5",
        ),
      )}
    >
      {title}
    </Text>
  );
}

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
