import logoUrl from "#/features/ai/images/claude.svg?no-inline";
import { errorOf, HTTP_STATUS } from "#/features/ai/key-problem";
import type { ProviderProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

const COMPANY = "Anthropic";
const API_VERSION = "2023-06-01";
const BROWSER_BLOCKED = "CORS requests are not allowed";
const WORKSPACE_HEADER = "anthropic-workspace-id";

function keyProblem(status: number, body: unknown): ProviderProblem {
  const { message } = errorOf(body);
  const says = (text: string) =>
    typeof message === "string" && message.includes(text);

  switch (status) {
    case HTTP_STATUS.badRequest:
      return says(WORKSPACE_HEADER) ? "noWorkspace" : "unavailable";
    case HTTP_STATUS.unauthorized:
      return says(BROWSER_BLOCKED) ? "browserBlocked" : "wrong";
    case HTTP_STATUS.paymentRequired:
      return "noCredit";
    case HTTP_STATUS.forbidden:
    case HTTP_STATUS.notFound:
      return "noPermission";
    default:
      return "unavailable";
  }
}

export const CLAUDE = {
  id: "claude",
  name: "Claude",
  company: COMPANY,
  product: COMPANY,
  logo: { url: logoUrl, singleColour: false },
  console: "Claude Console",
  keyUrl: "https://platform.claude.com/keys/api-keys",
  limitUrl: "https://platform.claude.com/spending/spend-limits",
  baseUrl: "https://api.anthropic.com/v1",
  model: "claude-sonnet-5-6",
  keyPrefixes: ["sk-ant-"],
  headers: (key) => ({
    "x-api-key": key,
    "anthropic-version": API_VERSION,
    "anthropic-dangerous-direct-browser-access": "true",
  }),
  keyProblem,
  notice: {
    warning: false,
    title: () => m.ai_data_title({ company: COMPANY }),
    paragraphs: [m.ai_data_claude],
  },
} as const satisfies AiProvider;
