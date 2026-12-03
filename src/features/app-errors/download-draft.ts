import { JSON_MIME_TYPE } from "#/features/export/constants";
import { toJson } from "#/features/export/json-export";
import type { Draft } from "#/features/storage/draft-format";

export function draftFile(draft: Draft): Blob {
  return new Blob([toJson(draft.resume, draft.settings)], {
    type: JSON_MIME_TYPE,
  });
}
