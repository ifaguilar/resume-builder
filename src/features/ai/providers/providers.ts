import { CLAUDE } from "#/features/ai/providers/claude";
import { GEMINI } from "#/features/ai/providers/gemini";
import { OPENAI } from "#/features/ai/providers/openai";
import type { AiProvider } from "#/features/ai/providers/provider";

export const AI_PROVIDERS: readonly AiProvider[] = [CLAUDE, GEMINI, OPENAI];

export function providerById(id: unknown): AiProvider | undefined {
  return AI_PROVIDERS.find((provider) => provider.id === id);
}

export function providerOfKey(key: string): AiProvider | undefined {
  let owner: AiProvider | undefined;
  let longest = 0;
  for (const provider of AI_PROVIDERS) {
    for (const prefix of provider.keyPrefixes) {
      if (prefix.length > longest && key.startsWith(prefix)) {
        owner = provider;
        longest = prefix.length;
      }
    }
  }
  return owner;
}
