import { Trash2Icon } from "lucide-react";

import { RemoveTextButton } from "#/features/resume-form/components/remove-button";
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

type ConfirmRemoveButtonProps = {
  label: string;
  needsConfirm: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  onRemove: () => void;
};

export function ConfirmRemoveButton({
  label,
  needsConfirm,
  title,
  description,
  confirmLabel,
  onRemove,
}: ConfirmRemoveButtonProps) {
  const content = (
    <>
      <Trash2Icon aria-hidden data-icon="inline-start" />
      {label}
    </>
  );

  if (!needsConfirm) {
    return <RemoveTextButton onClick={onRemove}>{content}</RemoveTextButton>;
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<RemoveTextButton />}>
        {content}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
          <DestructiveAction onClick={onRemove}>
            <Trash2Icon data-icon="inline-start" />
            {confirmLabel}
          </DestructiveAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
