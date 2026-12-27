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
  actionIcon?: ReactNode;
  onClick: () => void;
};

export function ActionCard({
  icon: Icon,
  title,
  description,
  actionIcon,
  onClick,
}: ActionCardProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Item
      variant="outline"
      size="sm"
      render={
        <button
          type="button"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          onClick={onClick}
        />
      }
      className="border-border bg-card p-4 text-left shadow-sm hover:border-selected-line"
    >
      <ItemMedia className="mt-0.5 self-start text-muted-foreground">
        <Icon aria-hidden className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId} className="font-semibold">
          {title}
        </ItemTitle>
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description}
        </ItemDescription>
      </ItemContent>
      {actionIcon === undefined ? null : (
        <ItemActions>
          <span className="flex items-center text-muted-foreground transition-colors **:size-5 group-hover/item:text-primary">
            {actionIcon}
          </span>
        </ItemActions>
      )}
    </Item>
  );
}
