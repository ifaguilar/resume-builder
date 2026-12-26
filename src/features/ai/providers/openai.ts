import logoUrl from "#/features/ai/images/openai.svg?no-inline";
import { errorOf, HTTP_STATUS } from "#/features/ai/key-problem";
import type { ProviderProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

const COMPANY = "OpenAI";
const INVALID_KEY_CODE = "invalid_api_key";
const NO_CREDIT_CODES = ["credit_balance_exhausted", "insufficient_quota"];

function keyProblem(status: number, body: unknown): ProviderProblem {
  const { code, type } = errorOf(body);

  switch (status) {
    case HTTP_STATUS.unauthorized:
      return code === INVALID_KEY_CODE ? "wrong" : "noPermission";
    case HTTP_STATUS.forbidden:
    case HTTP_STATUS.notFound:
      return "noPermission";
    case HTTP_STATUS.tooManyRequests:
      return NO_CREDIT_CODES.some((item) => item === code || item === type)
        ? "noCredit"
        : "unavailable";
    default:
      return "unavailable";
  }
}

export const OPENAI = {
  id: "openai",
  name: COMPANY,
  company: COMPANY,
  product: "ChatGPT",
  logo: { url: logoUrl, singleColour: true },
  console: "OpenAI Platform",
  keyUrl: "https://platform.openai.com/api-keys",
  limitUrl: "https://platform.openai.com/settings/organization/limits",
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-6.2-sol",
  keyPrefixes: ["sk-"],
  headers: (key) => ({ Authorization: `Bearer ${key}` }),
  keyProblem,
  notice: {
    warning: false,
    title: () => m.ai_data_title({ company: COMPANY }),
    paragraphs: [m.ai_data_openai],
  },
} as const satisfies AiProvider;
