import { Collapsible } from "@base-ui/react/collapsible";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";
import * as motion from "motion/react-m";
import { use } from "react";
import type { ReactNode } from "react";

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
  messages: EntryMessages;
};

export function EntryHeader({ title, messages }: EntryHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b pb-3">
      <h3 className="min-w-0 truncate font-semibold">{title}</h3>
      <ReorderMenu label={messages.reorder()} />
    </div>
  );
}

export function CollapsibleEntryHeader({
  title,
  subtitle,
  store,
  step,
  index,
  messages,
}: EntryHeaderProps & {
  subtitle: string;
  store: ResumeForm["store"];
  step: StepId;
  index: number;
}) {
  const warnings = useEntryWarningCount(store, step, index);
  return (
    <div className="flex items-center gap-2 pr-3 group-data-open/card:border-b @lg/form:pr-4">
      <h3 className="flex min-w-0 flex-1">
        <Collapsible.Trigger className="flex min-w-0 flex-1 items-center gap-2 rounded-xl py-4 pl-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset @lg/form:pl-4">
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">{title}</span>
            {subtitle === "" ? null : (
              <span className="truncate text-sm text-muted-foreground">
                {subtitle}
              </span>
            )}
          </span>
          {warnings > 0 ? <WarningCount count={warnings} /> : null}
          <ChevronDownIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform group-data-open/card:rotate-180 motion-reduce:transition-none"
          />
        </Collapsible.Trigger>
      </h3>
      <ReorderMenu label={messages.reorder()} />
    </div>
  );
}

type Collapse = { open: boolean; onOpenChange: (open: boolean) => void };

type EntryCardProps = {
  header: ReactNode;
  remove: ReactNode;
  children: ReactNode;
  collapse?: Collapse;
};

export function EntryCard({
  header,
  remove,
  children,
  collapse,
}: EntryCardProps) {
  const item = use(SortableItemContext);
  const body = (
    <>
      {children}
      {remove}
    </>
  );

  return (
    <motion.section
      ref={item?.ref}
      {...fadeIn}
      // During a drag, dnd-kit leaves a hidden copy of this card where it will
      // land; the data-dnd-placeholder styles turn that copy into a drop slot.
      className={cn(
        "rounded-xl border bg-background shadow-xs data-dnd-placeholder:visible! data-dnd-placeholder:border-transparent data-dnd-placeholder:bg-primary/5 data-dnd-placeholder:shadow-none data-dnd-placeholder:ring-0 data-dnd-placeholder:outline-2 data-dnd-placeholder:-outline-offset-2 data-dnd-placeholder:outline-primary/50 data-dnd-placeholder:outline-dashed data-dnd-placeholder:*:invisible",
        collapse === undefined
          ? "bg-muted/40 px-3 py-4 @lg/form:px-4"
          : "has-[>[data-open]]:bg-muted/40",
        item?.isDragging && "relative z-10 shadow-xl ring-2 ring-primary/30",
      )}
    >
      {collapse === undefined ? (
        <div className="flex flex-col gap-5">
          {header}
          <div className="flex flex-col gap-6">{body}</div>
        </div>
      ) : (
        <Collapsible.Root
          open={collapse.open}
          onOpenChange={collapse.onOpenChange}
          className="group/card"
        >
          {header}
          <Collapsible.Panel hiddenUntilFound>
            <div className="flex flex-col gap-6 px-3 pt-5 pb-4 @lg/form:px-4">
              {body}
            </div>
          </Collapsible.Panel>
        </Collapsible.Root>
      )}
    </motion.section>
  );
}
