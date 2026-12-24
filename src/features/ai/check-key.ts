import { KEY_CHECK_TIMEOUT_MS } from "#/features/ai/constants";
import type { KeyProblem } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { providerOfKey } from "#/features/ai/providers/providers";

export type KeyCheck = "valid" | "cancelled" | KeyProblem;

const HEADER_SAFE_KEY = /^[!-~]+$/;

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function checkKey(
  provider: AiProvider,
  key: string,
  signal: AbortSignal,
): Promise<KeyCheck> {
  if (!HEADER_SAFE_KEY.test(key)) {
    return "wrong";
  }
  const owner = providerOfKey(key);
  if (owner && owner.id !== provider.id) {
    return "otherProvider";
  }
  const request = new AbortController();
  function abort() {
    request.abort();
  }
  const timer = setTimeout(abort, KEY_CHECK_TIMEOUT_MS);
  signal.addEventListener("abort", abort);
  try {
    const response = await fetch(
      `${provider.baseUrl}/models/${provider.model}`,
      {
        headers: provider.headers(key),
        signal: request.signal,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
      },
    );
    const result = response.ok
      ? "valid"
      : provider.keyProblem(response.status, await readBody(response));
    return signal.aborted ? "cancelled" : result;
  } catch {
    if (signal.aborted) {
      return "cancelled";
    }
    return request.signal.aborted ? "unavailable" : "offline";
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}
