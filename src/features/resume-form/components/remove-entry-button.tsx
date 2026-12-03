import { Trash2Icon } from "lucide-react";
import { use } from "react";

import { AddEntryButtonContext } from "#/features/resume-form/components/entry-list-context";
import { RemoveButton } from "#/features/resume-form/components/remove-button";
import type { EntryMessages } from "#/features/resume-form/constants";
import { hasContent } from "#/features/resume-form/has-content";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "#/shared/components/ui/alert-dialog";

type RemoveEntryButtonProps = {
  entry: unknown;
  entryName: string;
  messages: EntryMessages;
  onRemove: () => void;
};

export function RemoveEntryButton({
  entry,
  entryName,
  messages,
  onRemove,
}: RemoveEntryButtonProps) {
  const label = messages.remove();
  const addButtonRef = use(AddEntryButtonContext);

  // The card (and the dialog inside it) unmounts on removal, so wait a frame
  // for React and the dialog's own focus handling to finish.
  function removeAndMoveFocus() {
    onRemove();
    requestAnimationFrame(() => addButtonRef?.current?.focus());
  }

  if (!hasContent(entry)) {
    return (
      <IconTooltip label={label}>
        <RemoveButton onClick={removeAndMoveFocus}>
          <Trash2Icon />
        </RemoveButton>
      </IconTooltip>
    );
  }

  return (
    <AlertDialog>
      <IconTooltip label={label}>
        <AlertDialogTrigger render={<RemoveButton />}>
          <Trash2Icon />
        </AlertDialogTrigger>
      </IconTooltip>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{messages.removeTitle()}</AlertDialogTitle>
          <AlertDialogDescription>
            {m.form_remove_entry_description({ name: entryName })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
          <DestructiveAction onClick={removeAndMoveFocus}>
            <Trash2Icon data-icon="inline-start" />
            {m.form_remove_entry_confirm()}
          </DestructiveAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
