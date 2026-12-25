import { z } from "zod";

import type { Resume } from "#/features/resume/resume-schema";
import { parseSettings } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { DRAFT_FORMAT_VERSION } from "#/features/storage/constants";

export type Draft = { resume: Resume; settings: Settings };

const storedDraftSchema = z.looseObject({
  version: z.literal(DRAFT_FORMAT_VERSION),
  resume: z.looseObject({}),
});

export function serializeDraft(draft: Draft): string {
  return JSON.stringify({
    version: DRAFT_FORMAT_VERSION,
    resume: draft.resume,
    settings: draft.settings,
  });
}

export function parseDraft(text: string): Draft | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (!storedDraftSchema.validate(parsed)) {
    return undefined;
  }
  return { resume: parsed.resume, settings: parseSettings(parsed.settings) };
}
