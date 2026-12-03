import { Document, Page, Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { documentWord } from "#/features/languages/cv-language";
import type { Resume } from "#/features/resume/resume-schema";
import type { PageSize, Settings } from "#/features/resume/settings-schema";
import {
  ASIDE_SEPARATOR,
  CONTACT_SEPARATOR,
  DOCUMENT_TITLE_SEPARATOR,
  LABEL_SUFFIX,
  PDF_DATE_FEATURES,
} from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import {
  BODY_LEADING,
  HEADING_LEADING,
} from "#/features/templates/design-tokens";
import { PDF_FONT_FEATURES } from "#/features/templates/fonts/constants";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
import { Entry } from "#/features/templates/primitives/entry";
import { FormattedText } from "#/features/templates/primitives/formatted-text";
import { Link } from "#/features/templates/primitives/link";
import {
  Section,
  SectionHeading,
} from "#/features/templates/primitives/section";
import { resumeContent } from "#/features/templates/resume-content";
import type {
  CertificateLine,
  LabeledItem as LabeledItemContent,
  LinkedText,
  ResumeHeader,
  ResumeSection,
} from "#/features/templates/resume-content";
import { TemplateTheme, useTw } from "#/features/templates/template-theme";

// Letter is 50 pt shorter than A4, so it gets tighter top and bottom margins
// to keep a one-page CV on one page.
const PAGE_PADDING = {
  A4: "p-14",
  LETTER: "px-14 py-10",
} satisfies Record<PageSize, string>;
const SECTION_GAP = "mt-3";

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

function Contact({ contact }: { contact: LinkedText }) {
  return contact.href ? (
    <Link href={contact.href}>{contact.text}</Link>
  ) : (
    <Text>{contact.text}</Text>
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

function Header({ header }: { header: ResumeHeader }) {
  const tw = useTw();
  return (
    <View>
      {header.name ? (
        <Text style={tw(`text-2xl ${HEADING_LEADING} font-bold`)}>
          {header.name}
        </Text>
      ) : null}
      {header.label ? (
        <Text style={tw(`text-sm ${HEADING_LEADING}`)}>{header.label}</Text>
      ) : null}
      {header.contacts.length > 0 ? (
        <View style={tw("mt-2.5 flex-row flex-wrap gap-x-2 text-muted")}>
          {/* Each dot belongs to the contact before it, so a wrapped row
              ends with a dot instead of starting with one. */}
          {withContentKeys(header.contacts).map(({ key, item }, index) => (
            <View key={key} style={tw("flex-row gap-x-2")}>
              <Contact contact={item} />
              {index < header.contacts.length - 1 ? (
                <Text>{CONTACT_SEPARATOR}</Text>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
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

// Each line is its own group, a direct child of the Section, and the first
// carries the heading so it never ends a page alone.
function CertificateLines({
  lines,
  heading,
}: {
  lines: CertificateLine[];
  heading: ReactNode;
}) {
  const tw = useTw();
  return (
    <>
      {withContentKeys(lines).map(({ key, item }, index) => (
        <View
          key={key}
          wrap={false}
          style={index === 0 ? undefined : tw("mt-1")}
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
          <Text>
            <FormattedText text={section.text} />
          </Text>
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
            <BulletList topMargin="mt-1">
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
                aside={entry.aside ? <Aside aside={entry.aside} /> : null}
                highlights={entry.highlights}
              />
            ),
          )}
        </>
      );
  }
}

type TemplateProps = { resume: Resume; settings: Settings };

export function DefaultTemplate(props: TemplateProps) {
  return (
    <TemplateTheme settings={props.settings}>
      <DefaultDocument {...props} />
    </TemplateTheme>
  );
}

function DefaultDocument({ resume, settings }: TemplateProps) {
  const tw = useTw();
  const content = resumeContent(resume, settings);
  const { name } = content.header;
  const word = documentWord(content.language, settings.pageSize);

  return (
    <Document
      title={name ? name + DOCUMENT_TITLE_SEPARATOR + word : undefined}
      author={name || undefined}
      language={content.language}
    >
      <Page
        size={settings.pageSize}
        style={[
          tw(
            `${PAGE_PADDING[settings.pageSize]} font-sans text-xs ${BODY_LEADING} text-foreground`,
          ),
          { fontFeatureSettings: PDF_FONT_FEATURES },
        ]}
      >
        <Header header={content.header} />
        {content.sections.map((section) => (
          <Section key={section.id} topMargin={SECTION_GAP}>
            <SectionBody section={section} />
          </Section>
        ))}
      </Page>
    </Document>
  );
}
