import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import { CERTIFICATE_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { DateField } from "#/features/resume-form/fields/date-field";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Certificate } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";

const EMPTY_CERTIFICATE: Certificate = {};

const CERTIFICATE_FIELDS = {
  name: () => (
    <TextField
      label={m.form_certificate_name_label()}
      placeholder={m.form_certificate_name_placeholder()}
    />
  ),
  issuer: () => (
    <TextField
      label={m.form_certificate_issuer_label()}
      placeholder={m.form_certificate_issuer_placeholder()}
    />
  ),
  date: () => (
    <DateField label={m.form_certificate_date_label()} kind="single" />
  ),
  url: () => (
    <TextField
      label={m.form_certificate_url_label()}
      type="url"
      placeholder={m.form_certificate_url_placeholder()}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof CERTIFICATE_LAYOUT>>;

const CertificateFields = withFieldGroup({
  defaultValues: EMPTY_CERTIFICATE,
  render: function CertificateFields({ group }) {
    return (
      <FieldRows
        rows={CERTIFICATE_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => CERTIFICATE_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

export const CertificatesSection = withForm({
  ...resumeFormOptions,
  render: function CertificatesSection({ form }) {
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="certificates" />
        <EntrySection
          form={form}
          name="certificates"
          messages={ENTRY_MESSAGES.certificate}
          title={(entry) =>
            entryTitle(
              [entry?.name, entry?.issuer],
              ENTRY_MESSAGES.certificate.untitled(),
            )
          }
          subtitle={(entry) =>
            entryYears(undefined, entry?.date, m.form_date_present())
          }
          renderFields={(index) => (
            <CertificateFields
              key={index}
              form={form}
              fields={`certificates[${index}]`}
            />
          )}
        />
      </div>
    );
  },
});
