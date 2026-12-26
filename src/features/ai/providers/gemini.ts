import logoUrl from "#/features/ai/images/gemini.svg?no-inline";
import { errorOf, HTTP_STATUS } from "#/features/ai/key-problem";
import type { ProviderProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";
import { isRecord } from "#/shared/lib/is-record";

const INVALID_KEY_REASON = "API_KEY_INVALID";
const NO_FREE_TIER_STATUS = "FAILED_PRECONDITION";

function badRequestProblem(body: unknown): ProviderProblem {
  const error = errorOf(body);
  const details: unknown[] = Array.isArray(error.details) ? error.details : [];
  if (
    details.some(
      (detail) => isRecord(detail) && detail.reason === INVALID_KEY_REASON,
    )
  ) {
    return "wrong";
  }
  return error.status === NO_FREE_TIER_STATUS ? "noPermission" : "unavailable";
}

function keyProblem(status: number, body: unknown): ProviderProblem {
  switch (status) {
    case HTTP_STATUS.badRequest:
      return badRequestProblem(body);
    case HTTP_STATUS.unauthorized:
      return "inactive";
    case HTTP_STATUS.paymentRequired:
      return "noCredit";
    case HTTP_STATUS.forbidden:
      return "noPermission";
    default:
      return "unavailable";
  }
}

export const GEMINI = {
  id: "gemini",
  name: "Gemini",
  company: "Google",
  product: "Google",
  logo: { url: logoUrl, singleColour: false },
  console: "Google AI Studio",
  keyUrl: "https://aistudio.google.com/apikey",
  limitUrl: "https://aistudio.google.com/spend",
  baseUrl: "https://generativelanguage.googleapis.com/v1beta",
  model: "gemini-helium",
  keyPrefixes: ["AIza", "AQ."],
  headers: (key) => ({ "x-goog-api-key": key }),
  keyProblem,
  notice: {
    warning: true,
    title: m.ai_gemini_billing_title,
    paragraphs: [m.ai_gemini_billing_text, m.ai_gemini_billing_regions],
  },
} as const satisfies AiProvider;
