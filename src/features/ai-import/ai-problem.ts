import {
  APICallError,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
} from "ai";

import type { ImportProblem } from "#/features/ai-import/import-problem";
import { errorOf, HTTP_STATUS } from "#/features/ai/key-problem";
import type { AiProvider } from "#/features/ai/providers/provider";
import { isRecord } from "#/shared/lib/is-record";

const OK = 200;
const SERVICE_UNAVAILABLE = 503;
const OVERLOADED = 529;
const DAILY_LIMIT_CODE = "quota_exceeded";
const SPENDING_LIMIT_CODE = /(?:spend|usage)_limit_(?:reached|exceeded)$/;
const CLAUDE_SPENDING_LIMIT = /^You have reached your specified .*usage limits/;

function parseBody(body: unknown): unknown {
  if (typeof body !== "string") {
    return body;
  }
  try {
    const parsed: unknown = JSON.parse(body);
    return Array.isArray(parsed) ? parsed[0] : parsed;
  } catch {
    return undefined;
  }
}

function limitOf(body: unknown): ImportProblem | undefined {
  const { code, details, message } = errorOf(body);
  const codes = [code, isRecord(details) ? details.error_code : undefined];
  if (
    codes.some((item) => SPENDING_LIMIT_CODE.test(String(item))) ||
    CLAUDE_SPENDING_LIMIT.test(String(message))
  ) {
    return "spendingLimit";
  }
  return code === DAILY_LIMIT_CODE ? "dailyLimit" : undefined;
}

function refusalOf(
  { statusCode, responseBody }: APICallError,
  provider: AiProvider,
): ImportProblem {
  if (statusCode === undefined) {
    return "offline";
  }
  if (statusCode === OK) {
    return "unreadable";
  }
  const body = parseBody(responseBody);
  const problem = limitOf(body) ?? provider.keyProblem(statusCode, body);
  if (problem !== "unavailable") {
    return problem;
  }
  if (statusCode === HTTP_STATUS.tooManyRequests) {
    return "limit";
  }
  return statusCode === SERVICE_UNAVAILABLE || statusCode === OVERLOADED
    ? "busy"
    : "unavailable";
}

export function aiProblemOf(
  error: unknown,
  provider: AiProvider,
): ImportProblem {
  if (APICallError.isInstance(error)) {
    return refusalOf(error, provider);
  }
  if (NoObjectGeneratedError.isInstance(error)) {
    switch (error.finishReason) {
      case "length":
        return "cutOff";
      case "content-filter":
        return "refused";
      default:
        return "unreadable";
    }
  }
  if (NoOutputGeneratedError.isInstance(error)) {
    return "unreadable";
  }
  if (error instanceof DOMException && error.name === "TimeoutError") {
    return "tookTooLong";
  }
  return error instanceof TypeError ? "offline" : "unavailable";
}
