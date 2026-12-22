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
  PAGE_WIDTH_PT,
  PDF_DATE_FEATURES,
} from "#/features/templates/constants";
import { contactRows } from "#/features/templates/contact-rows";
import { withContentKeys } from "#/features/templates/content-keys";
import type { Keyed } from "#/features/templates/content-keys";
import { HEADING_LEADING, pageTw } from "#/features/templates/design-tokens";
import type { TemplateTw } from "#/features/templates/design-tokens";
import { PDF_FONT_FEATURES } from "#/features/templates/fonts/constants";
import { measureText } from "#/features/templates/fonts/measure-text";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
import { Entry } from "#/features/templates/primitives/entry";
import { Link } from "#/features/templates/primitives/link";
import { RichBlocks } from "#/features/templates/primitives/rich-blocks";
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
import {
  TemplateTheme,
  useSpacing,
  useTw,
} from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

const PAGE_PADDING = {
  A4: "p-14",
  LETTER: "px-14 py-10",
} satisfies Record<PageSize, string>;

function points(value: unknown): number | undefined {
  return typeof value === "number" ? value : undefined;
}

function lineWidthOf(pageSize: PageSize): number | undefined {
  const padding = pageTw(PAGE_PADDING[pageSize]);
  const left = points(padding.paddingLeft ?? padding.padding);
  const right = points(padding.paddingRight ?? padding.padding);
  if (left === undefined || right === undefined) {
    return undefined;
  }
  return PAGE_WIDTH_PT[pageSize] - left - right;
}

function packContacts(
  tw: TemplateTw,
  contacts: Keyed<LinkedText>[],
  lineWidth: number | undefined,
): Keyed<LinkedText>[][] {
  const fontSize = points(tw("text-xs").fontSize);
  const gap = points(tw("gap-x-2").columnGap);
  if (fontSize === undefined || gap === undefined || lineWidth === undefined) {
    return [contacts];
  }
  const separatorWidth = measureText(CONTACT_SEPARATOR, fontSize);
  const widths = contacts.map(({ item }) => measureText(item.text, fontSize));
  if (
    separatorWidth === undefined ||
    !widths.every((width): width is number => width !== undefined)
  ) {
    return [contacts];
  }
  return contactRows(contacts, widths, { separatorWidth, gap, lineWidth });
}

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

function Header({
  header,
  lineWidth,
}: {
  header: ResumeHeader;
  lineWidth: number | undefined;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  const rows = packContacts(tw, withContentKeys(header.contacts), lineWidth);
  return (
    <View>
      {header.name ? (
        <Text style={tw(`text-2xl ${HEADING_LEADING} font-bold`)}>
          {header.name}
        </Text>
      ) : null}
      {header.label ? (
        <Text style={tw(`mt-0.5 text-lg ${HEADING_LEADING} font-medium`)}>
          {header.label}
        </Text>
      ) : null}
      {header.contacts.length > 0 ? (
        <View
          style={tw(
            cn(
              "mt-2.5 text-muted",
              spacing === "compact" && "mt-1.5",
              spacing === "roomy" && "mt-3.5",
            ),
          )}
        >
          {withContentKeys(rows).map(({ key: rowKey, item: row }) => (
            <View key={rowKey} style={tw("flex-row flex-wrap gap-x-2")}>
              {row.map(({ key, item }, index) => (
                <View key={key} style={tw("flex-row gap-x-2")}>
                  <Contact contact={item} />
                  {index < row.length - 1 ? (
                    <Text>{CONTACT_SEPARATOR}</Text>
                  ) : null}
                </View>
              ))}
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
  const spacing = useSpacing();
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
          pageTw(PAGE_PADDING[settings.pageSize]),
          tw(
            cn(
              "font-sans text-xs leading-snug text-foreground",
              spacing === "compact" && "leading-tight",
              spacing === "roomy" && "leading-normal",
            ),
          ),
          { fontFeatureSettings: PDF_FONT_FEATURES },
        ]}
      >
        <Header
          header={content.header}
          lineWidth={lineWidthOf(settings.pageSize)}
        />
        {content.sections.map((section) => (
          <Section key={section.id}>
            <SectionBody section={section} />
          </Section>
        ))}
      </Page>
    </Document>
  );
}
