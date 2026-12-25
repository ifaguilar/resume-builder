import { EntrySection } from "#/features/resume-form/components/entry-section";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { ENTRY_TITLES } from "#/features/resume-form/entry-titles";
import { entryYears } from "#/features/resume-form/entry-years";
import { CERTIFICATE_LAYOUT } from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Certificate } from "#/features/resume/resume-schema";
import { m } from "#/paraglide/messages.js";

const EMPTY_CERTIFICATE: Certificate = {};

const CERTIFICATE_FIELDS = {
  name: (field) => (
    <field.TextField
      label={m.form_certificate_name_label()}
      placeholder={m.form_certificate_name_placeholder()}
    />
  ),
  issuer: (field) => (
    <field.TextField
      label={m.form_certificate_issuer_label()}
      placeholder={m.form_certificate_issuer_placeholder()}
    />
  ),
  date: (field) => (
    <field.DateField label={m.form_certificate_date_label()} kind="single" />
  ),
  url: (field) => (
    <field.TextField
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
            {(field) => CERTIFICATE_FIELDS[name](field)}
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
          title={ENTRY_TITLES.certificates}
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
