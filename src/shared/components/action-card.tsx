import type { LucideIcon } from "lucide-react";
import { useId } from "react";
import type { ReactNode } from "react";

import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";

type ActionCardProps = {
  icon: LucideIcon;
  title: string;
  description: string;
  note?: string;
  actionIcon?: ReactNode;
  busy?: boolean;
  onClick: () => void;
};

export function ActionCard({
  icon: Icon,
  title,
  description,
  note,
  actionIcon,
  busy,
  onClick,
}: ActionCardProps) {
  const titleId = useId();
  const descriptionId = useId();
  const noteId = useId();

  return (
    <Item
      variant="outline"
      size="sm"
      render={
        <button
          type="button"
          aria-labelledby={titleId}
          aria-describedby={
            note === undefined ? descriptionId : `${descriptionId} ${noteId}`
          }
          aria-busy={busy}
          onClick={onClick}
        />
      }
      className="text-left hover:bg-muted/50"
    >
      <ItemMedia className="size-10 rounded-lg bg-muted text-foreground">
        <Icon aria-hidden className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId}>{title}</ItemTitle>
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description}
        </ItemDescription>
        {note === undefined ? null : (
          <span id={noteId} className="text-xs break-all text-muted-foreground">
            {note}
          </span>
        )}
      </ItemContent>
      {actionIcon === undefined ? null : (
        <ItemActions>
          <span className="flex size-8 items-center justify-center rounded-full border text-muted-foreground transition-colors **:size-4 group-hover/item:border-primary group-hover/item:bg-primary group-hover/item:text-primary-foreground">
            {actionIcon}
          </span>
        </ItemActions>
      )}
    </Item>
  );
}
