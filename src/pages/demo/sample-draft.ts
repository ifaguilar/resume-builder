import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import sample from "#/features/sample/sample-resume.json";
import type { Draft } from "#/features/storage/draft-format";

const resume: Resume = sample;

export const SAMPLE_DRAFT: Draft = { resume, settings: DEFAULT_SETTINGS };
