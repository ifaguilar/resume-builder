import {
  BriefcaseIcon,
  CircleCheckBigIcon,
  FileBadgeIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  LanguagesIcon,
  TextIcon,
  UserRoundIcon,
  WrenchIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { StepId } from "#/features/resume-form/steps";

export const STEP_ICONS: Record<StepId, LucideIcon> = {
  personal: UserRoundIcon,
  summary: TextIcon,
  skills: WrenchIcon,
  languages: LanguagesIcon,
  work: BriefcaseIcon,
  projects: FolderGit2Icon,
  education: GraduationCapIcon,
  certificates: FileBadgeIcon,
  finish: CircleCheckBigIcon,
};
