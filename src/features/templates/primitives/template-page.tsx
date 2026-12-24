import { Document, Page } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { documentWord } from "#/features/languages/cv-language";
import type { PageSize } from "#/features/resume/settings-schema";
import {
  DOCUMENT_TITLE_SEPARATOR,
  PAGE_WIDTH_PT,
} from "#/features/templates/constants";
import { pageTw } from "#/features/templates/design-tokens";
import { PDF_FONT_FEATURES } from "#/features/templates/fonts/constants";
import { points } from "#/features/templates/points";
import type { ResumeContent } from "#/features/templates/resume-content";
import {
  LineWidthContext,
  useSpacing,
  useTw,
} from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

export function TemplatePage({
  content,
  pageSize,
  children,
}: {
  content: ResumeContent;
  pageSize: PageSize;
  children: ReactNode;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  const { name } = content.header;
  const word = documentWord(content.language, pageSize);
  const padding = pageTw(cn("px-14 py-10", pageSize === "A4" && "py-14"));
  const left = points(padding.paddingLeft);
  const right = points(padding.paddingRight);
  const lineWidth =
    left === undefined || right === undefined
      ? undefined
      : PAGE_WIDTH_PT[pageSize] - left - right;

  return (
    <Document
      title={name ? name + DOCUMENT_TITLE_SEPARATOR + word : undefined}
      author={name || undefined}
      language={content.language}
    >
      <Page
        size={pageSize}
        style={[
          padding,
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
        <LineWidthContext value={lineWidth}>{children}</LineWidthContext>
      </Page>
    </Document>
  );
}
