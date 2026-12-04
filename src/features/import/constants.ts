import { m } from "#/paraglide/messages.js";

export const JSON_FILE_ACCEPT = "application/json,.json";

export const MAX_IMPORT_MEGABYTES = 5;
const BYTES_PER_KILOBYTE = 1024;
const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * BYTES_PER_KILOBYTE;
export const MAX_IMPORT_BYTES = MAX_IMPORT_MEGABYTES * BYTES_PER_MEGABYTE;

export const IMPORT_ERROR_MESSAGES = {
  notJson: m.import_error_not_json,
  notAResume: m.import_error_not_a_resume,
  unreadable: m.import_error_unreadable,
  tooLarge: () => m.import_error_too_large({ megabytes: MAX_IMPORT_MEGABYTES }),
} as const;
