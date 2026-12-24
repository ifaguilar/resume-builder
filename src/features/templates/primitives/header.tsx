import { Text, View } from "@react-pdf/renderer";

import { CONTACT_SEPARATOR } from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import { HEADING_LEADING } from "#/features/templates/design-tokens";
import { packContacts } from "#/features/templates/pack-contacts";
import { Link } from "#/features/templates/primitives/link";
import type {
  LinkedText,
  ResumeHeader,
} from "#/features/templates/resume-content";
import {
  useLineWidth,
  useSpacing,
  useTw,
} from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

function Contact({ contact }: { contact: LinkedText }) {
  return contact.href ? (
    <Link href={contact.href}>{contact.text}</Link>
  ) : (
    <Text>{contact.text}</Text>
  );
}

export function Header({
  header,
  centered = false,
}: {
  header: ResumeHeader;
  centered?: boolean;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  const lineWidth = useLineWidth();
  const rows = packContacts(tw, withContentKeys(header.contacts), lineWidth);
  return (
    <View style={centered ? tw("text-center") : undefined}>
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
            <View
              key={rowKey}
              style={tw(
                cn("flex-row flex-wrap gap-x-2", centered && "justify-center"),
              )}
            >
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
