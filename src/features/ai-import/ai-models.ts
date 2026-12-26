import type { generateText, FilePart, LanguageModel } from "ai";

import type { AiKey } from "#/features/ai/ai-key";
import type { AiProviderId } from "#/features/ai/providers/provider";

type AiModel = {
  model: LanguageModel;
  options?: Parameters<typeof generateText>[0]["providerOptions"];
  pdfOptions?: FilePart["providerOptions"];
};

function fetchSafely(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  return fetch(input, {
    ...init,
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
  });
}

function settingsOf({ provider, key }: AiKey) {
  return {
    apiKey: key,
    baseURL: provider.baseUrl,
    headers: provider.headers(key),
    fetch: fetchSafely,
  };
}

const LOAD_MODEL: Record<AiProviderId, (aiKey: AiKey) => Promise<AiModel>> = {
  claude: async (aiKey) => {
    const { createAnthropic } = await import("@ai-sdk/anthropic");
    return { model: createAnthropic(settingsOf(aiKey))(aiKey.provider.model) };
  },
  gemini: async (aiKey) => {
    const { createGoogle } = await import("@ai-sdk/google");
    return {
      model: createGoogle(settingsOf(aiKey)).interactions(aiKey.provider.model),
      options: { google: { store: false } },
      pdfOptions: {
        google: {
          processing: {
            type: "static",
            pageOptions: { contentLayers: ["page_image", "page_text"] },
          },
        },
      },
    };
  },
  openai: async (aiKey) => {
    const { createOpenAI } = await import("@ai-sdk/openai");
    return {
      model: createOpenAI(settingsOf(aiKey))(aiKey.provider.model),
      options: { openai: { store: false, strictJsonSchema: true } },
    };
  },
};

export function loadModel(aiKey: AiKey): Promise<AiModel> {
  return LOAD_MODEL[aiKey.provider.id](aiKey);
}
