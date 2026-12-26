import {
  MAX_PDF_MEGABYTES,
  MAX_PDF_PAGES,
} from "#/features/ai-import/constants";
import { KEY_PROBLEM_TEXTS } from "#/features/ai/key-problem-texts";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

export const IMPORT_PROBLEM_TEXTS = {
  ...KEY_PROBLEM_TEXTS,
  word: () => m.ai_import_problem_word(),
  severalFiles: () => m.ai_import_problem_several_files(),
  tooLarge: () =>
    m.ai_import_problem_too_large({ megabytes: MAX_PDF_MEGABYTES }),
  tooManyPages: () =>
    m.ai_import_problem_too_many_pages({ pages: MAX_PDF_PAGES }),
  password: () => m.ai_import_problem_password(),
  broken: () => m.ai_import_problem_broken(),
  nothingFound: () => m.ai_import_problem_nothing_found(),
  limit: m.ai_import_problem_limit,
  dailyLimit: m.ai_import_problem_daily_limit,
  spendingLimit: m.ai_import_problem_spending_limit,
  busy: () => m.ai_import_problem_busy(),
  tookTooLong: () => m.ai_import_problem_took_too_long(),
  cutOff: () => m.ai_import_problem_cut_off(),
  refused: () => m.ai_import_problem_refused(),
  unreadable: () => m.ai_import_problem_unreadable(),
  unavailable: () => m.ai_import_problem_unavailable(),
} as const satisfies Record<string, (provider: AiProvider) => string>;

export type ShownProblem = keyof typeof IMPORT_PROBLEM_TEXTS;
export type ImportProblem = "cancelled" | ShownProblem;
export type NextStep = "chooseFile" | "tryAgain" | "changeKey";

export const NEXT_STEPS = {
  word: ["chooseFile"],
  severalFiles: ["chooseFile"],
  tooLarge: ["chooseFile"],
  tooManyPages: ["chooseFile"],
  password: ["chooseFile"],
  broken: ["chooseFile"],
  nothingFound: ["chooseFile"],
  refused: ["chooseFile"],
  cutOff: ["tryAgain", "chooseFile"],
  busy: ["tryAgain"],
  limit: ["tryAgain"],
  tookTooLong: ["tryAgain"],
  unreadable: ["tryAgain"],
  offline: ["tryAgain"],
  unavailable: ["tryAgain"],
  dailyLimit: ["tryAgain", "changeKey"],
  spendingLimit: ["tryAgain", "changeKey"],
  noCredit: ["tryAgain", "changeKey"],
  noPermission: ["tryAgain", "changeKey"],
  inactive: ["tryAgain", "changeKey"],
  wrong: ["changeKey"],
  browserBlocked: ["changeKey"],
  noWorkspace: ["changeKey"],
} as const satisfies Record<ShownProblem, readonly NextStep[]>;

export type Failed = { ok: false; problem: ImportProblem };

export function failed(problem: ImportProblem): Failed {
  return { ok: false, problem };
}
