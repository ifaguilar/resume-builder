import { PlusIcon } from "lucide-react";

import { STEP_ICONS } from "#/features/resume-form/step-icons";
import { STEP_TEXT } from "#/features/resume-form/steps";
import type { OptionalSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";
import { ActionCard } from "#/shared/components/action-card";

const SECTION_DESCRIPTIONS = {
  work: m.form_add_work_description,
  education: m.form_add_education_description,
  projects: m.form_add_projects_description,
  languages: m.form_add_languages_description,
  certificates: m.form_add_certificates_description,
} as const satisfies Record<OptionalSectionId, () => string>;

export function AddSectionCards({
  available,
  onAdd,
}: {
  available: readonly OptionalSectionId[];
  onAdd: (id: OptionalSectionId) => void;
}) {
  return (
    <ul className="flex flex-col gap-2">
      {available.map((id) => (
        <li key={id}>
          <ActionCard
            icon={STEP_ICONS[id]}
            title={STEP_TEXT[id].title()}
            description={SECTION_DESCRIPTIONS[id]()}
            actionIcon={<PlusIcon aria-hidden />}
            onClick={() => onAdd(id)}
          />
        </li>
      ))}
    </ul>
  );
}
