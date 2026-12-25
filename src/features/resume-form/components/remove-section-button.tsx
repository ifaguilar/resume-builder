import { useSelector } from "@tanstack/react-form";

import { ConfirmRemoveButton } from "#/features/resume-form/components/confirm-remove-button";
import { STEP_TEXT } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { OptionalSectionId } from "#/features/resume/constants";
import { m } from "#/paraglide/messages.js";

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
  const count = useSelector(form.store, (state) =>
    entryCount(state.values[section]),
  );

  function remove() {
    form.setFieldValue(section, undefined);
    onRemove(section);
  }

  return (
    <ConfirmRemoveButton
      label={m.form_remove_section()}
      needsConfirm={count > 0}
      title={m.form_remove_section_title({ step: STEP_TEXT[section].title() })}
      description={m.form_remove_section_description({ count })}
      confirmLabel={m.form_remove_section_confirm()}
      onRemove={remove}
    />
  );
}
