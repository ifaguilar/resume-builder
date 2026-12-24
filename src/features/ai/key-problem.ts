import { isRecord } from "#/shared/lib/is-record";

export type KeyProblem =
  | "wrong"
  | "inactive"
  | "otherProvider"
  | "noCredit"
  | "noPermission"
  | "browserBlocked"
  | "noWorkspace"
  | "offline"
  | "unavailable";

export const HTTP_STATUS = {
  badRequest: 400,
  unauthorized: 401,
  paymentRequired: 402,
  forbidden: 403,
  notFound: 404,
  tooManyRequests: 429,
} as const;

export function errorOf(body: unknown): Record<string, unknown> {
  return isRecord(body) && isRecord(body.error) ? body.error : {};
}
