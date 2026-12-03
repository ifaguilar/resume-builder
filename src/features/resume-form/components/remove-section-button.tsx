import { useStore } from "@tanstack/react-form";
import { Trash2Icon } from "lucide-react";

import { STEP_TEXT } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { OptionalSectionId } from "#/features/resume/constants";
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

// A value the form can't list still goes with the section, as one entry.
function entryCount(value: unknown): number {
  if (value === undefined) {
    return 0;
  }
  return Array.isArray(value) ? value.length : 1;
}

export function RemoveSectionButton({
  form,
  section,
  onRemove,
}: {
  form: ResumeForm;
  section: OptionalSectionId;
  onRemove: (section: OptionalSectionId) => void;
}) {
  const count = useStore(form.store, (state) =>
    entryCount(state.values[section]),
  );

  function remove() {
    form.setFieldValue(section, undefined);
    onRemove(section);
  }

  const button = (
    <>
      <Trash2Icon aria-hidden data-icon="inline-start" />
      {m.form_remove_section()}
    </>
  );

  if (count === 0) {
    return (
      <Button variant="ghost" className="-ml-2.5 self-start" onClick={remove}>
        {button}
      </Button>
    );
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={<Button variant="ghost" className="-ml-2.5 self-start" />}
      >
        {button}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {m.form_remove_section_title({ step: STEP_TEXT[section].title() })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {m.form_remove_section_description({ count })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
          <DestructiveAction onClick={remove}>
            <Trash2Icon data-icon="inline-start" />
            {m.form_remove_section_confirm()}
          </DestructiveAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
