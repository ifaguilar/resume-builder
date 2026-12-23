import { Text, View } from "@react-pdf/renderer";

import { LABEL_SUFFIX } from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
import { CertificateLines } from "#/features/templates/primitives/certificate-lines";
import { Entry } from "#/features/templates/primitives/entry";
import { Header } from "#/features/templates/primitives/header";
import { Link } from "#/features/templates/primitives/link";
import { RichBlocks } from "#/features/templates/primitives/rich-blocks";
import {
  Section,
  SectionHeading,
} from "#/features/templates/primitives/section";
import { TemplatePage } from "#/features/templates/primitives/template-page";
import { resumeContent } from "#/features/templates/resume-content";
import type {
  LabeledItem as LabeledItemContent,
  LinkedText,
  ResumeSection,
} from "#/features/templates/resume-content";
import { useTw } from "#/features/templates/template-theme";
import type { TemplateProps } from "#/features/templates/template-theme";

function LabeledItem({ label, value }: LabeledItemContent) {
  const tw = useTw();
  return (
    <Bullet>
      {label && (
        <Text style={tw("font-semibold")}>
          {value ? label + LABEL_SUFFIX : label}
        </Text>
      )}
      {value && <Text>{value}</Text>}
    </Bullet>
  );
}

function Aside({ aside }: { aside: LinkedText }) {
  const tw = useTw();
  return aside.href ? (
    <Link href={aside.href}>{aside.text}</Link>
  ) : (
    <Text style={tw("text-muted")}>{aside.text}</Text>
  );
}

function SectionBody({ section }: { section: ResumeSection }) {
  const heading = <SectionHeading title={section.title} />;
  switch (section.id) {
    case "summary":
      return (
        <>
          {heading}
          <RichBlocks blocks={section.blocks} />
        </>
      );
    case "skills": {
      const [first, ...rest] = withContentKeys(section.items);
      return (
        <>
          <View wrap={false}>
            {heading}
            <BulletList>
              {first ? <LabeledItem {...first.item} /> : null}
            </BulletList>
          </View>
          {rest.length > 0 ? (
            <BulletList spaced>
              {rest.map(({ key, item }) => (
                <LabeledItem key={key} {...item} />
              ))}
            </BulletList>
          ) : null}
        </>
      );
    }
    case "certificates":
      return <CertificateLines lines={section.lines} heading={heading} />;
    default:
      return (
        <>
          {withContentKeys(section.entries).map(
            ({ key, item: entry }, index) => (
              <Entry
                key={key}
                heading={index === 0 ? heading : undefined}
                title={entry.title}
                date={entry.date}
                subtitle={entry.subtitle}
                details={entry.details}
                aside={entry.aside ? <Aside aside={entry.aside} /> : null}
                highlights={entry.highlights}
              />
            ),
          )}
        </>
      );
  }
}

export function DefaultTemplate({ resume, settings }: TemplateProps) {
  const content = resumeContent(resume, settings);
  return (
    <TemplatePage content={content} pageSize={settings.pageSize}>
      <Header header={content.header} />
      {content.sections.map((section) => (
        <Section key={section.id}>
          <SectionBody section={section} />
        </Section>
      ))}
    </TemplatePage>
  );
}
