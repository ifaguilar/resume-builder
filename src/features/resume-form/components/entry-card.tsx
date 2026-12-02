import { Collapsible } from "@base-ui/react/collapsible";
import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { use } from "react";
import type { ReactNode } from "react";

import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { WarningCount } from "#/features/resume-form/components/step-mark";
import { useEntryWarningCount } from "#/features/resume-form/components/use-entry-warning-count";
import type { EntryMessages } from "#/features/resume-form/constants";
import type { StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { ReorderMenu } from "#/shared/components/reorder-menu";
import { SortableItemContext } from "#/shared/components/sortable-item-context";
import { fadeIn } from "#/shared/lib/motion-transitions";

type EntryHeaderProps = {
  title: string;
  entry: unknown;
  messages: EntryMessages;
  onRemove: () => void;
};

// Sections render this inside a form.Subscribe for the entry: an array field
// in "array" mode re-renders only when entries are added, removed or moved.
export function EntryHeader({
  title,
  entry,
  messages,
  onRemove,
}: EntryHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b pb-3">
      <div className="flex min-w-0 items-center gap-1">
        <ReorderMenu label={messages.reorder()} />
        <h3 className="truncate font-semibold">{title}</h3>
      </div>
      <RemoveEntryButton
        entry={entry}
        entryName={title}
        messages={messages}
        onRemove={onRemove}
      />
    </div>
  );
}

// A header that opens and closes its card, with what tells collapsed cards
// apart: the years and the warnings inside.
export function CollapsibleEntryHeader({
  title,
  years,
  store,
  step,
  index,
  entry,
  messages,
  onRemove,
}: EntryHeaderProps & {
  years: string;
  store: ResumeForm["store"];
  step: StepId;
  index: number;
}) {
  const warnings = useEntryWarningCount(store, step, index);
  return (
    <div className="flex items-center justify-between gap-2 group-data-open/card:border-b group-data-open/card:pb-3">
      <div className="flex min-w-0 items-center gap-1">
        <ReorderMenu label={messages.reorder()} />
        <h3 className="flex min-w-0">
          <Collapsible.Trigger className="flex min-w-0 items-center gap-1.5 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
            <ChevronRightIcon
              aria-hidden
              className="size-4 shrink-0 text-muted-foreground transition-transform group-data-open/card:rotate-90 motion-reduce:transition-none"
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-semibold">{title}</span>
              {years === "" ? null : (
                <span className="truncate text-sm text-muted-foreground">
                  {years}
                </span>
              )}
            </span>
          </Collapsible.Trigger>
        </h3>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {warnings > 0 ? <WarningCount count={warnings} /> : null}
        <RemoveEntryButton
          entry={entry}
          entryName={title}
          messages={messages}
          onRemove={onRemove}
        />
      </div>
    </div>
  );
}

type Collapse = { open: boolean; onOpenChange: (open: boolean) => void };

type EntryCardProps = {
  header: ReactNode;
  children: ReactNode;
  collapse?: Collapse;
};

export function EntryCard({ header, children, collapse }: EntryCardProps) {
  const item = use(SortableItemContext);

  return (
    <motion.section
      ref={item?.ref}
      {...fadeIn}
      // During a drag, dnd-kit leaves a hidden copy of this card where it will
      // land; the data-dnd-placeholder styles turn that copy into a drop slot.
      className={cn(
        "rounded-xl border bg-background px-3 py-4 shadow-xs data-dnd-placeholder:visible! data-dnd-placeholder:border-transparent data-dnd-placeholder:bg-primary/5 data-dnd-placeholder:shadow-none data-dnd-placeholder:ring-0 data-dnd-placeholder:outline-2 data-dnd-placeholder:-outline-offset-2 data-dnd-placeholder:outline-primary/50 data-dnd-placeholder:outline-dashed data-dnd-placeholder:*:invisible @lg/form:px-4",
        item?.isDragging && "relative z-10 shadow-xl ring-2 ring-primary/30",
      )}
    >
      {collapse === undefined ? (
        <div className="flex flex-col gap-5">
          {header}
          <div className="flex flex-col gap-6">{children}</div>
        </div>
      ) : (
        <Collapsible.Root
          open={collapse.open}
          onOpenChange={collapse.onOpenChange}
          className="group/card"
        >
          {header}
          {/* Hidden until the browser's find-in-page lands inside, so the
              fields stay mounted and keep their warnings. */}
          <Collapsible.Panel hiddenUntilFound>
            <div className="flex flex-col gap-6 pt-5">{children}</div>
          </Collapsible.Panel>
        </Collapsible.Root>
      )}
    </motion.section>
  );
}
