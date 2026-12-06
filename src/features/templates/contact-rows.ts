import { CONTACT_ROW_SLACK_PT } from "#/features/templates/constants";

export type ContactRowLayout = {
  separatorWidth: number;
  gap: number;
  lineWidth: number;
};

export function contactRows<T>(
  items: T[],
  widths: number[],
  { separatorWidth, gap, lineWidth }: ContactRowLayout,
): T[][] {
  const limit = lineWidth - CONTACT_ROW_SLACK_PT;
  const joiner = gap + separatorWidth + gap;
  const rows: T[][] = [];
  let row: T[] = [];
  let used = 0;
  items.forEach((item, index) => {
    const width = widths[index] ?? 0;
    if (row.length > 0 && used + joiner + width <= limit) {
      row.push(item);
      used += joiner + width;
      return;
    }
    if (row.length > 0) {
      rows.push(row);
    }
    row = [item];
    used = width;
  });
  if (row.length > 0) {
    rows.push(row);
  }
  return rows;
}
