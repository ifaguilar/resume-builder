const BYTES_PER_KILOBYTE = 1024;
const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * BYTES_PER_KILOBYTE;

export const MAX_PDF_MEGABYTES = 10;
export const MAX_PDF_BYTES = MAX_PDF_MEGABYTES * BYTES_PER_MEGABYTE;
export const MAX_PDF_PAGES = 10;
export const MAX_ANSWER_TOKENS = 32_000;
export const ANSWER_TIMEOUT_MINUTES = 3;
const MS_PER_MINUTE = 60_000;
export const ANSWER_TIMEOUT_MS = ANSWER_TIMEOUT_MINUTES * MS_PER_MINUTE;
export const PDF_NAME = "cv.pdf";
export const PDF_TYPE = "application/pdf";
export const WORD_TYPES = [
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
export const FILE_ACCEPT = [
  PDF_TYPE,
  ".pdf",
  ...WORD_TYPES,
  ".doc",
  ".docx",
].join();
