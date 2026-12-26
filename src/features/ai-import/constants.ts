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
const DOC_TYPE = "application/msword";
const DOCX_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const WORD_TYPES = [DOC_TYPE, DOCX_TYPE];
export const FILE_ACCEPT = {
  [PDF_TYPE]: [".pdf"],
  [DOC_TYPE]: [".doc"],
  [DOCX_TYPE]: [".docx"],
};
