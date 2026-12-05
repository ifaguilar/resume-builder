import { Link as PdfLink, Text } from "@react-pdf/renderer";
import { cn } from "cn";
import { Fragment } from "react";

import type { RichText } from "#/features/resume/rich-text";
import { withContentKeys } from "#/features/templates/content-keys";
import { useTw } from "#/features/templates/template-theme";

export function FormattedText({
  text,
  muted = false,
}: {
  text: RichText;
  muted?: boolean;
}) {
  const tw = useTw();
  return withContentKeys(text).map(({ key, item: run }) => {
    const emphasis = cn(run.bold && "font-semibold", run.italic && "italic");
    if (run.href) {
      return (
        <PdfLink
          key={key}
          src={run.href}
          style={tw(
            cn("underline", emphasis, muted ? "text-muted" : "text-foreground"),
          )}
        >
          {run.text}
        </PdfLink>
      );
    }
    return emphasis ? (
      <Text key={key} style={tw(emphasis)}>
        {run.text}
      </Text>
    ) : (
      <Fragment key={key}>{run.text}</Fragment>
    );
  });
}
