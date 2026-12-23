import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import {
  ASIDE_SEPARATOR,
  LABEL_SUFFIX,
  PDF_DATE_FEATURES,
} from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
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
  CertificateLine,
  LabeledItem as LabeledItemContent,
  LinkedText,
  ResumeSection,
} from "#/features/templates/resume-content";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import type { TemplateProps } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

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

function CertificateRow({ line }: { line: CertificateLine }) {
  const tw = useTw();
  const { name } = line;
  return (
    <View style={tw("flex-row gap-4")}>
      <Text style={tw("flex-1")}>
        {name.href ? (
          <Link href={name.href} className="font-semibold text-foreground">
            {name.text}
          </Link>
        ) : (
          <Text style={tw("font-semibold")}>{name.text}</Text>
        )}
        {line.issuer ? (
          <Text style={tw("text-muted")}>
            {(name.text ? ASIDE_SEPARATOR : "") + line.issuer}
          </Text>
        ) : null}
      </Text>
      {line.date ? (
        <Text
          style={[tw("text-muted"), { fontFeatureSettings: PDF_DATE_FEATURES }]}
        >
          {line.date}
        </Text>
      ) : null}
    </View>
  );
}

function CertificateLines({
  lines,
  heading,
}: {
  lines: CertificateLine[];
  heading: ReactNode;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <>
      {withContentKeys(lines).map(({ key, item }, index) => (
        <View
          key={key}
          wrap={false}
          style={
            index === 0
              ? undefined
              : tw(
                  cn(
                    "mt-1",
                    spacing === "compact" && "mt-0.5",
                    spacing === "roomy" && "mt-1.5",
                  ),
                )
          }
        >
          {index === 0 ? heading : null}
          <CertificateRow line={item} />
        </View>
      ))}
    </>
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
