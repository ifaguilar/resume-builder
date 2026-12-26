import type { ProviderProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

export const KEY_PROBLEM_TEXTS = {
  wrong: m.ai_key_problem_wrong,
  inactive: m.ai_key_problem_inactive,
  noCredit: m.ai_key_problem_no_credit,
  noPermission: m.ai_key_problem_no_permission,
  browserBlocked: m.ai_key_problem_browser_blocked,
  noWorkspace: m.ai_key_problem_no_workspace,
  offline: m.ai_key_problem_offline,
  unavailable: m.ai_key_problem_unavailable,
} as const satisfies Record<ProviderProblem, (provider: AiProvider) => string>;
