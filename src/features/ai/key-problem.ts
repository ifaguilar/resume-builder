import { isRecord } from "#/shared/lib/is-record";

export type KeyProblem =
  | "wrong"
  | "inactive"
  | "noCredit"
  | "noPermission"
  | "offline"
  | "unavailable";

const BAD_REQUEST = 400;
const UNAUTHORIZED = 401;
const PAYMENT_REQUIRED = 402;
const FORBIDDEN = 403;
const INVALID_KEY_REASON = "API_KEY_INVALID";
const NO_FREE_TIER_STATUS = "FAILED_PRECONDITION";

function badRequestProblem(body: unknown): KeyProblem {
  const error = isRecord(body) ? body.error : undefined;
  if (!isRecord(error)) {
    return "unavailable";
  }
  const details: unknown[] = Array.isArray(error.details) ? error.details : [];
  if (
    details.some(
      (detail) => isRecord(detail) && detail.reason === INVALID_KEY_REASON,
    )
  ) {
    return "wrong";
  }
  return error.status === NO_FREE_TIER_STATUS ? "noPermission" : "unavailable";
}

export function keyProblem(status: number, body: unknown): KeyProblem {
  switch (status) {
    case BAD_REQUEST:
      return badRequestProblem(body);
    case UNAUTHORIZED:
      return "inactive";
    case PAYMENT_REQUIRED:
      return "noCredit";
    case FORBIDDEN:
      return "noPermission";
    default:
      return "unavailable";
  }
}
