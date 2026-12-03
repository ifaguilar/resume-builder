import { Trash2Icon } from "lucide-react";
import { use } from "react";
import type { ComponentProps } from "react";

import { AddEntryButtonContext } from "#/features/resume-form/components/entry-list-context";
import type { EntryMessages } from "#/features/resume-form/constants";
import { hasContent } from "#/features/resume-form/has-content";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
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
import { Button } from "#/shared/components/ui/button";

function RemoveButton(props: ComponentProps<typeof Button>) {
  return <Button variant="ghost" className="-ml-2.5 self-start" {...props} />;
}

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

  const content = (
    <>
      <Trash2Icon aria-hidden data-icon="inline-start" />
      {label}
    </>
  );

  if (!hasContent(entry)) {
    return <RemoveButton onClick={removeAndMoveFocus}>{content}</RemoveButton>;
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<RemoveButton />}>
        {content}
      </AlertDialogTrigger>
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
