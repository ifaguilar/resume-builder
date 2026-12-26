import { CLAUDE } from "#/features/ai/providers/claude";
import { GEMINI } from "#/features/ai/providers/gemini";
import { OPENAI } from "#/features/ai/providers/openai";

type End = "done" | "cutOff" | "refused";

const CLAUDE_STOP = {
  done: "end_turn",
  cutOff: "max_tokens",
  refused: "refusal",
};
const TOKENS = { input_tokens: 1, output_tokens: 1 };

export const FAKED_AI = [
  {
    provider: CLAUDE,
    url: "https://api.anthropic.com/v1/messages",
    keyHeader: "x-api-key",
    reply: (text: string, end: End = "done") => ({
      type: "message",
      id: "made-up",
      role: "assistant",
      model: CLAUDE.model,
      content: [{ type: "text", text }],
      stop_reason: CLAUDE_STOP[end],
      stop_sequence: null,
      usage: TOKENS,
    }),
  },
  {
    provider: GEMINI,
    url: "https://generativelanguage.googleapis.com/v1beta/interactions",
    keyHeader: "x-goog-api-key",
    reply: (text: string, end: End = "done") => ({
      id: "made-up",
      model: GEMINI.model,
      status: end === "done" ? "completed" : "incomplete",
      steps: [{ type: "model_output", content: [{ type: "text", text }] }],
    }),
  },
  {
    provider: OPENAI,
    url: "https://api.openai.com/v1/responses",
    keyHeader: "authorization",
    reply: (text: string, end: End = "done") => ({
      id: "made-up",
      object: "response",
      created_at: 1,
      model: OPENAI.model,
      status: end === "cutOff" ? "incomplete" : "completed",
      incomplete_details:
        end === "cutOff" ? { reason: "max_output_tokens" } : null,
      output: [
        {
          type: "message",
          id: "made-up",
          role: "assistant",
          status: "completed",
          content: [
            end === "refused"
              ? { type: "refusal", refusal: text }
              : { type: "output_text", text, annotations: [] },
          ],
        },
      ],
      usage: TOKENS,
    }),
  },
] as const;
