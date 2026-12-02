import { FileBadgeIcon, FolderGit2Icon, LanguagesIcon } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useId } from "react";

import { STEP_TEXT } from "#/features/resume-form/steps";
import { OPTIONAL_SECTION_IDS } from "#/features/resume/constants";
import type { OptionalSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";

const SECTION_CARDS = {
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
      className="text-left hover:bg-muted"
    >
      <ItemMedia variant="icon">
        <Icon aria-hidden />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId}>{STEP_TEXT[id].title()}</ItemTitle>
        {/* The card is wide enough at the 360 px panel only for two lines in
            English; French and German need three. */}
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description()}
        </ItemDescription>
      </ItemContent>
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

  if (available.length === 0) {
    return (
      <p className="px-2 text-sm text-muted-foreground">
        {m.form_add_all_added()}
      </p>
    );
  }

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
