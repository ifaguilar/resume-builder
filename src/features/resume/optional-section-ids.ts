import {
  OPTIONAL_CV_SECTIONS,
  OPTIONAL_SECTION_IDS,
} from "#/features/resume/constants";
import type {
  CvSectionId,
  OptionalSectionId,
} from "#/features/resume/constants";

export function cvSectionOf(id: OptionalSectionId): CvSectionId | undefined {
  return OPTIONAL_CV_SECTIONS[id];
}

export function optionalSectionOf(
  id: CvSectionId,
): OptionalSectionId | undefined {
  return OPTIONAL_SECTION_IDS.find((optional) => cvSectionOf(optional) === id);
}
