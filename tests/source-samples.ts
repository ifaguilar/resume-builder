import type { Resume } from "#/features/resume/resume-schema";
import type { PdfText } from "#/shared/lib/pdf-text";

export type SourceSample = { resume: Resume; pdf: PdfText };

const files = import.meta.glob<SourceSample>("./source-lines/*.json", {
  eager: true,
  import: "default",
});

export const SOURCE_SAMPLES = Object.entries(files).map(
  ([path, { resume, pdf }]) => ({
    name: path.slice(path.lastIndexOf("/") + 1),
    resume,
    pdf,
  }),
);
