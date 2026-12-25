import { ConfirmRemoveButton } from "#/features/resume-form/components/confirm-remove-button";
import type { EntryMessages } from "#/features/resume-form/constants";
import { hasContent } from "#/features/resume-form/has-content";
import { m } from "#/paraglide/messages.js";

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
  return (
    <ConfirmRemoveButton
      label={messages.remove()}
      needsConfirm={hasContent(entry)}
      title={messages.removeTitle()}
      description={m.form_remove_entry_description({ name: entryName })}
      confirmLabel={m.form_remove_entry_confirm()}
      onRemove={onRemove}
    />
  );
}
