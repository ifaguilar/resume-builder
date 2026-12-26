import {
  MAX_PDF_MEGABYTES,
  MAX_PDF_PAGES,
} from "#/features/ai-import/constants";
import type { KeyProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { m } from "#/paraglide/messages.js";

type Names = Pick<AiProvider, "company" | "console">;

export const IMPORT_PROBLEM_TEXTS = {
  tooLarge: () =>
    m.ai_import_problem_too_large({ megabytes: MAX_PDF_MEGABYTES }),
  tooManyPages: () =>
    m.ai_import_problem_too_many_pages({ pages: MAX_PDF_PAGES }),
  password: () => m.ai_import_problem_password(),
  broken: () => m.ai_import_problem_broken(),
  limit: ({ company }: Names) => m.ai_import_problem_limit({ company }),
  dailyLimit: ({ company }: Names) =>
    m.ai_import_problem_daily_limit({ company }),
  spendingLimit: ({ company, console }: Names) =>
    m.ai_import_problem_spending_limit({ company, console }),
  busy: ({ company }: Names) => m.ai_import_problem_busy({ company }),
  tookTooLong: ({ company }: Names) =>
    m.ai_import_problem_took_too_long({ company }),
  cutOff: ({ company }: Names) => m.ai_import_problem_cut_off({ company }),
  refused: ({ company }: Names) => m.ai_import_problem_refused({ company }),
  unreadable: ({ company }: Names) =>
    m.ai_import_problem_unreadable({ company }),
  unavailable: () => m.ai_import_problem_unavailable(),
} as const;

export type ImportProblem =
  | "cancelled"
  | KeyProblem
  | keyof typeof IMPORT_PROBLEM_TEXTS;

export type Failed = { ok: false; problem: ImportProblem };

export function failed(problem: ImportProblem): Failed {
  return { ok: false, problem };
}
