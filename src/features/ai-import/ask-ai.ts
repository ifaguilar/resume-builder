import { generateText, Output } from "ai";

import { loadModel } from "#/features/ai-import/ai-models";
import { aiProblemOf } from "#/features/ai-import/ai-problem";
import { aiResumeSchema } from "#/features/ai-import/ai-resume-schema";
import type { AiResume } from "#/features/ai-import/ai-resume-schema";
import {
  ANSWER_TIMEOUT_MS,
  MAX_ANSWER_TOKENS,
  PDF_NAME,
  PDF_TYPE,
} from "#/features/ai-import/constants";
import { failed } from "#/features/ai-import/import-problem";
import type { Failed } from "#/features/ai-import/import-problem";
import { INSTRUCTIONS } from "#/features/ai-import/instructions";
import type { AiKey } from "#/features/ai/ai-key";

const REQUEST = "Copy the CV in this PDF into the fields.";

export async function askAi(
  pdf: Uint8Array,
  aiKey: AiKey,
  signal: AbortSignal,
): Promise<{ ok: true; answer: AiResume } | Failed> {
  try {
    const { model, options, pdfOptions } = await loadModel(aiKey);
    const { output } = await generateText({
      model,
      instructions: INSTRUCTIONS,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "file",
              data: pdf,
              mediaType: PDF_TYPE,
              filename: PDF_NAME,
              providerOptions: pdfOptions,
            },
            { type: "text", text: REQUEST },
          ],
        },
      ],
      output: Output.object({ schema: aiResumeSchema }),
      maxOutputTokens: MAX_ANSWER_TOKENS,
      maxRetries: 0,
      timeout: ANSWER_TIMEOUT_MS,
      abortSignal: signal,
      providerOptions: options,
    });
    return signal.aborted ? failed("cancelled") : { ok: true, answer: output };
  } catch (error) {
    return failed(
      signal.aborted ? "cancelled" : aiProblemOf(error, aiKey.provider),
    );
  }
}
