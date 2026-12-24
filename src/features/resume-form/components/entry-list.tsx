import { PlusIcon } from "lucide-react";
import { use, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";

import { EntryRevealContext } from "#/features/resume-form/components/entry-reveal-context";
import type { EntryMessages } from "#/features/resume-form/constants";
import { useListKeys } from "#/features/resume-form/use-list-keys";
import { AnnounceContext } from "#/shared/components/announce-context";
import { SortableItem, SortableList } from "#/shared/components/sortable-list";
import { Button } from "#/shared/components/ui/button";

type OtherAdd = { label: string; onAdd: () => void };

type EntryListProps = {
  revealKey: string;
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
  revealKey,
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
  const keys = useListKeys(count);
  const announce = use(AnnounceContext);
  const revealers = use(EntryRevealContext);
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

  const entryKeys = keys.keys;
  useEffect(() => {
    if (revealers === null) {
      return undefined;
    }
    const reveal = (index: number) => {
      const key = entryKeys[index];
      if (key !== undefined) {
        setOpenKeys((current) => new Set(current).add(key));
      }
    };
    revealers.set(revealKey, reveal);
    return () => {
      if (revealers.get(revealKey) === reveal) {
        revealers.delete(revealKey);
      }
    };
  }, [revealers, revealKey, entryKeys]);

  function add(addEntry: () => void) {
    flushSync(() => {
      addEntry();
      for (const key of keys.insert(count)) {
        setOpen(key, true);
      }
    });
    const cards = listRef.current?.querySelectorAll("section");
    cards?.[cards.length - 1]
      ?.querySelector<HTMLElement>("input, textarea")
      ?.focus();
  }

  function remove(index: number) {
    flushSync(() => {
      onRemove(index);
      keys.remove(index);
    });
    addButtonRef.current?.focus();
  }

  function move(from: number, to: number) {
    onMove(from, to);
    keys.move(from, to);
    announce(messages.moved({ position: to + 1, count }));
  }

  return (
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
          data-add-entry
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
  );
}
