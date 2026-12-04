import { useDragDropMonitor } from "@dnd-kit/react";
import {
  ArrowDownIcon,
  ArrowDownToLineIcon,
  ArrowUpIcon,
  ArrowUpToLineIcon,
  GripVerticalIcon,
} from "lucide-react";
import { use, useState } from "react";

import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { SortableItemContext } from "#/shared/components/sortable-item-context";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";
import { MIN_SORTABLE_ITEMS } from "#/shared/constants";

export function ReorderMenu({ label }: { label: string }) {
  const item = use(SortableItemContext);
  const [isOpen, setIsOpen] = useState(false);

  useDragDropMonitor({ onDragStart: () => setIsOpen(false) });

  if (!item) {
    return null;
  }

  if (item.count < MIN_SORTABLE_ITEMS) {
    return (
      <Button
        variant="ghost"
        size="icon-sm"
        className="shrink-0 text-muted-foreground"
        aria-label={label}
        disabled
      >
        <GripVerticalIcon />
      </Button>
    );
  }

  const { handleRef, index, count, move } = item;
  const isFirst = index === 0;
  const isLast = index === count - 1;

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <IconTooltip label={label}>
        <DropdownMenuTrigger
          ref={handleRef}
          onMouseDown={(event) => event.preventBaseUIHandler()}
          onClick={() => setIsOpen(true)}
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              className="shrink-0 cursor-grab touch-none text-muted-foreground"
            />
          }
        >
          <GripVerticalIcon />
        </DropdownMenuTrigger>
      </IconTooltip>
      <DropdownMenuContent className="w-auto">
        <DropdownMenuItem disabled={isFirst} onClick={() => move(index - 1)}>
          <ArrowUpIcon />
          {m.shared_move_up()}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isLast} onClick={() => move(index + 1)}>
          <ArrowDownIcon />
          {m.shared_move_down()}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isFirst} onClick={() => move(0)}>
          <ArrowUpToLineIcon />
          {m.shared_move_to_top()}
        </DropdownMenuItem>
        <DropdownMenuItem disabled={isLast} onClick={() => move(count - 1)}>
          <ArrowDownToLineIcon />
          {m.shared_move_to_bottom()}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
