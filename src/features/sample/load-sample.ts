import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import { storage } from "#/features/storage/storage";
import type { SaveResult } from "#/features/storage/storage";

export async function saveSampleDraft(): Promise<SaveResult> {
  const { default: sample } =
    await import("#/features/sample/sample-resume.json");
  const resume: Resume = sample;
  return storage.saveDraft({ resume, settings: DEFAULT_SETTINGS });
}
