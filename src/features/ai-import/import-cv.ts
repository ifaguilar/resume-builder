import { failed } from "#/features/ai-import/import-problem";
import type { Failed } from "#/features/ai-import/import-problem";
import { readCvPdf } from "#/features/ai-import/read-cv-pdf";
import { toResume } from "#/features/ai-import/to-resume";
import type { AiKey } from "#/features/ai/ai-key";
import { checkFacts } from "#/features/fact-check/check-facts";
import type { FactReport } from "#/features/fact-check/check-facts";
import type { Resume } from "#/features/resume/resume-schema";
import type { PdfText } from "#/shared/lib/pdf-text";

export type ImportedCv = {
  ok: true;
  resume: Resume;
  pdf: PdfText;
  facts: FactReport;
};

async function loadAskAi() {
  try {
    const { askAi } = await import("#/features/ai-import/ask-ai");
    return askAi;
  } catch {
    return undefined;
  }
}

export async function importCv(
  file: Blob,
  aiKey: AiKey,
  signal: AbortSignal,
): Promise<ImportedCv | Failed> {
  const pdf = await readCvPdf(file);
  if (signal.aborted) {
    return failed("cancelled");
  }
  if (!pdf.ok) {
    return pdf;
  }
  const askAi = await loadAskAi();
  if (askAi === undefined) {
    return failed("unavailable");
  }
  const result = await askAi(pdf.bytes, aiKey, signal);
  if (!result.ok) {
    return result;
  }
  const resume = toResume(result.answer);
  const facts = checkFacts(resume, pdf.text);
  return facts.checks.length === 0
    ? failed("nothingFound")
    : { ok: true, resume, pdf: pdf.text, facts };
}
