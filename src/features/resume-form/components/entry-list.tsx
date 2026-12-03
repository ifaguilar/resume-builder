import { PlusIcon } from "lucide-react";
import { use, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import { AddEntryButtonContext } from "#/features/resume-form/components/entry-list-context";
import type { EntryMessages } from "#/features/resume-form/constants";
import { useListKeys } from "#/features/resume-form/use-list-keys";
import { AnnounceContext } from "#/shared/components/announce-context";
import { SortableItem, SortableList } from "#/shared/components/sortable-list";
import { Button } from "#/shared/components/ui/button";

// A second kind of entry the list can add, such as a career break in Work.
type OtherAdd = { label: string; onAdd: () => void };

type EntryListProps = {
  count: number;
  messages: EntryMessages;
  onAdd: () => void;
  otherAdd?: OtherAdd;
  onRemove: (index: number) => void;
  onMove: (from: number, to: number) => void;
  children: (entry: {
    index: number;
    remove: () => void;
    collapse: { open: boolean; onOpenChange: (open: boolean) => void };
  }) => ReactNode;
};

export function EntryList({
  count,
  messages,
  onAdd,
  otherAdd,
  onRemove,
  onMove,
  children,
}: EntryListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const focusNewEntry = useRef(false);
  const keys = useListKeys(count);
  const announce = use(AnnounceContext);
  // By list key, so a card stays open when it moves. Cards start collapsed.
  const [openKeys, setOpenKeys] = useState<ReadonlySet<number>>(
    () => new Set(),
  );

  function setOpen(key: number, open: boolean) {
    setOpenKeys((current) => {
      const next = new Set(current);
      if (open) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  }

  // The new entry's card only exists after the list re-renders.
  useEffect(() => {
    if (!focusNewEntry.current) {
      return;
    }
    focusNewEntry.current = false;
    const cards = listRef.current?.querySelectorAll("section");
    cards?.[cards.length - 1]
      ?.querySelector<HTMLElement>("input, textarea")
      ?.focus();
  });

  function add(addEntry: () => void) {
    focusNewEntry.current = true;
    addEntry();
    for (const key of keys.insert(count)) {
      setOpen(key, true);
    }
  }

  function remove(index: number) {
    onRemove(index);
    keys.remove(index);
  }

  function move(from: number, to: number) {
    onMove(from, to);
    keys.move(from, to);
    announce(messages.moved({ position: to + 1, count }));
  }

  return (
    <AddEntryButtonContext value={addButtonRef}>
      <div ref={listRef} className="flex flex-col gap-4">
        {count === 0 ? (
          <p className="text-sm text-muted-foreground">{messages.empty()}</p>
        ) : (
          <SortableList onMove={move}>
            {keys.keys.map((key, index) => (
              <SortableItem
                key={key}
                id={key}
                index={index}
                count={count}
                onMove={move}
              >
                {children({
                  index,
                  remove: () => remove(index),
                  collapse: {
                    open: openKeys.has(key),
                    onOpenChange: (open) => setOpen(key, open),
                  },
                })}
              </SortableItem>
            ))}
          </SortableList>
        )}
        <div className="flex flex-wrap gap-2">
          <Button
            ref={addButtonRef}
            variant="outline"
            size="sm"
            onClick={() => add(onAdd)}
          >
            <PlusIcon data-icon="inline-start" />
            {messages.add()}
          </Button>
          {otherAdd && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => add(otherAdd.onAdd)}
            >
              <PlusIcon data-icon="inline-start" />
              {otherAdd.label}
            </Button>
          )}
        </div>
      </div>
    </AddEntryButtonContext>
  );
}
