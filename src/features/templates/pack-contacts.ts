import { CONTACT_SEPARATOR } from "#/features/templates/constants";
import { contactRows } from "#/features/templates/contact-rows";
import type { Keyed } from "#/features/templates/content-keys";
import type { TemplateTw } from "#/features/templates/design-tokens";
import { measureText } from "#/features/templates/fonts/measure-text";
import { points } from "#/features/templates/points";
import type { LinkedText } from "#/features/templates/resume-content";

export function packContacts(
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
