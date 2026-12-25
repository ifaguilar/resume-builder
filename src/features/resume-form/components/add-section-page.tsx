import {
  BriefcaseIcon,
  FileBadgeIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  LanguagesIcon,
  PlusIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { STEP_TEXT } from "#/features/resume-form/steps";
import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type { OptionalSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";

const SECTION_CARDS = {
  work: {
    icon: BriefcaseIcon,
    description: m.form_add_work_description,
  },
  education: {
    icon: GraduationCapIcon,
    description: m.form_add_education_description,
  },
  projects: {
    icon: FolderGit2Icon,
    description: m.form_add_projects_description,
  },
  languages: {
    icon: LanguagesIcon,
    description: m.form_add_languages_description,
  },
  certificates: {
    icon: FileBadgeIcon,
    description: m.form_add_certificates_description,
  },
} as const satisfies Record<
  OptionalSectionId,
  { icon: LucideIcon; description: () => string }
>;

export function AddSectionPage({
  addedSections,
  onAdd,
}: {
  addedSections: readonly OptionalSectionId[];
  onAdd: (id: OptionalSectionId) => void;
}) {
  const available = OPTIONAL_SECTION_IDS.filter(
    (id) => !addedSections.includes(id),
  );

  return (
    <ul className="flex flex-col gap-2">
      {available.map((id) => (
        <li key={id}>
          <ActionCard
            icon={SECTION_CARDS[id].icon}
            title={STEP_TEXT[id].title()}
            description={SECTION_CARDS[id].description()}
            actionIcon={<PlusIcon aria-hidden />}
            onClick={() => onAdd(id)}
          />
        </li>
      ))}
    </ul>
  );
}
