import { useStore } from "@tanstack/react-form";

import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import {
  resumeFormOptions,
  withForm,
} from "#/features/resume-form/use-resume-form";
import { isRecordOrMissing } from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

export const SummarySection = withForm({
  ...resumeFormOptions,
  render: function SummarySection({ form }) {
    const basics: unknown = useStore(
      form.store,
      (state) => state.values.basics,
    );
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="summary" />
        {isRecordOrMissing(basics) ? (
          <form.AppField name="basics.summary">
            {(field) => (
              <field.TextField
                multiline
                label={m.form_summary_label()}
                placeholder={m.form_summary_placeholder()}
                description={m.form_summary_tip()}
              />
            )}
          </form.AppField>
        ) : null}
      </div>
    );
  },
});
