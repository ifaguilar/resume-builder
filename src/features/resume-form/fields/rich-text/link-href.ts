import { ALLOWED_LINK, MAILTO_PREFIX } from "#/features/resume/constants";
import { withHttps } from "#/features/resume/with-https";

const EMAIL_ADDRESS = /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/;

export function linkHref(input: string): string | undefined {
  const trimmed = input.trim();
  const href = EMAIL_ADDRESS.test(trimmed)
    ? `${MAILTO_PREFIX}${trimmed}`
    : withHttps(trimmed);
  return ALLOWED_LINK.test(href) ? href : undefined;
}
