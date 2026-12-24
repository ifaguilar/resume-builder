import {
  GEMINI_KEY_HEADER,
  GEMINI_MODEL,
  GEMINI_ORIGIN,
  KEY_CHECK_TIMEOUT_MS,
} from "#/features/ai/constants";
import { keyProblem } from "#/features/ai/key-problem";
import type { KeyProblem } from "#/features/ai/key-problem";

export type KeyCheck = "valid" | "cancelled" | KeyProblem;

const KEY_CHECK_URL = `${GEMINI_ORIGIN}/v1beta/models/${GEMINI_MODEL}`;
const HEADER_SAFE_KEY = /^[!-~]+$/;

async function readBody(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

export async function checkKey(
  key: string,
  signal: AbortSignal,
): Promise<KeyCheck> {
  if (!HEADER_SAFE_KEY.test(key)) {
    return "wrong";
  }
  const request = new AbortController();
  function abort() {
    request.abort();
  }
  const timer = setTimeout(abort, KEY_CHECK_TIMEOUT_MS);
  signal.addEventListener("abort", abort);
  try {
    const response = await fetch(KEY_CHECK_URL, {
      headers: { [GEMINI_KEY_HEADER]: key },
      signal: request.signal,
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
    });
    const result = response.ok
      ? "valid"
      : keyProblem(response.status, await readBody(response));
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
