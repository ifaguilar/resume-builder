import { Text, View } from "@react-pdf/renderer";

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
    <View
      style={tw(
        cn(
          "mb-1.5 border-b border-accent pb-0.5",
          spacing === "compact" && "mb-1",
          spacing === "roomy" && "mb-2",
        ),
      )}
    >
      <Text style={tw(`text-sm ${HEADING_LEADING} font-bold uppercase`)}>
        {title}
      </Text>
    </View>
  );
}

export function ClassicTemplate({ resume, settings }: TemplateProps) {
  const content = resumeContent(resume, settings);
  return (
    <TemplatePage content={content} pageSize={settings.pageSize}>
      <Header header={content.header} centered />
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
