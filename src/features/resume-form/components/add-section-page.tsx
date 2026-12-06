import {
  BriefcaseIcon,
  FileBadgeIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  LanguagesIcon,
  PlusIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";

import { STEP_TEXT } from "#/features/resume-form/steps";
import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type { OptionalSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";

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

function SectionCard({
  id,
  onAdd,
}: {
  id: OptionalSectionId;
  onAdd: (id: OptionalSectionId) => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const { icon: Icon, description } = SECTION_CARDS[id];

  return (
    <Item
      variant="outline"
      size="sm"
      render={
        <button
          type="button"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          onClick={() => onAdd(id)}
        />
      }
      className="text-left hover:bg-muted/50"
    >
      <ItemMedia className="size-10 rounded-lg bg-muted text-foreground">
        <Icon aria-hidden className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId}>{STEP_TEXT[id].title()}</ItemTitle>
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description()}
        </ItemDescription>
      </ItemContent>
      <ItemActions>
        <span className="flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors group-hover/item:border-primary group-hover/item:bg-primary group-hover/item:text-primary-foreground">
          <PlusIcon aria-hidden className="size-4" />
        </span>
      </ItemActions>
    </Item>
  );
}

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
          <SectionCard id={id} onAdd={onAdd} />
        </li>
      ))}
    </ul>
  );
}
