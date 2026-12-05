export type TextRun = {
  text: string;
  bold?: true;
  italic?: true;
  href?: string;
};

export type RichText = TextRun[];

export function plainText(text: string): RichText {
  return text ? [{ text }] : [];
}

export function richTextString(runs: RichText): string {
  return runs.map((run) => run.text).join("");
}
