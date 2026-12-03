import {
  CollapsibleEntryHeader,
  EntryCard,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import { entryYears } from "#/features/resume-form/entry-years";
import {
  StoredValue,
  StoredValueCard,
} from "#/features/resume-form/fields/stored-value-card";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type { Certificate } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";

const EMPTY_CERTIFICATE: Certificate = {};

const CertificateFields = withFieldGroup({
  defaultValues: EMPTY_CERTIFICATE,
  render: function CertificateFields({ group }) {
    return (
      <>
        <group.AppField name="name">
          {(field) => (
            <field.TextField
              label={m.form_certificate_name_label()}
              placeholder={m.form_certificate_name_placeholder()}
            />
          )}
        </group.AppField>
        <div className="grid grid-cols-1 gap-x-4 gap-y-6 @2xl/form:grid-cols-2">
          <group.AppField name="issuer">
            {(field) => (
              <field.TextField
                label={m.form_certificate_issuer_label()}
                placeholder={m.form_certificate_issuer_placeholder()}
              />
            )}
          </group.AppField>
          <group.AppField name="date">
            {(field) => (
              <field.DateField
                label={m.form_certificate_date_label()}
                kind="single"
              />
            )}
          </group.AppField>
        </div>
        <group.AppField name="url">
          {(field) => (
            <field.TextField
              label={m.form_certificate_url_label()}
              type="url"
              placeholder={m.form_certificate_url_placeholder()}
            />
          )}
        </group.AppField>
      </>
    );
  },
});

export const CertificatesSection = withForm({
  ...resumeFormOptions,
  render: function CertificatesSection({ form }) {
    return (
      <div className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="certificates" />
        <form.Field name="certificates" mode="array">
          {(field) => {
            const value: unknown = field.state.value;
            if (!isListOrMissing(value)) {
              return (
                <StoredValueCard
                  value={value}
                  onClear={() => field.handleChange(undefined)}
                />
              );
            }
            const entries = field.state.value ?? [];
            return (
              <EntryList
                count={entries.length}
                messages={ENTRY_MESSAGES.certificate}
                onAdd={() => field.pushValue({})}
                onRemove={(index) => field.removeValue(index)}
                onMove={(from, to) => field.moveValue(from, to)}
              >
                {({ index, remove, collapse }) => (
                  <EntryCard
                    collapse={collapse}
                    remove={
                      <form.Subscribe
                        selector={(state) => state.values.certificates?.[index]}
                      >
                        {(entry) => (
                          <RemoveEntryButton
                            entry={entry}
                            entryName={entryTitle(
                              [entry?.name, entry?.issuer],
                              ENTRY_MESSAGES.certificate.untitled(),
                            )}
                            messages={ENTRY_MESSAGES.certificate}
                            onRemove={remove}
                          />
                        )}
                      </form.Subscribe>
                    }
                    header={
                      <form.Subscribe
                        selector={(state) => state.values.certificates?.[index]}
                      >
                        {(entry) => (
                          <CollapsibleEntryHeader
                            title={entryTitle(
                              [entry?.name, entry?.issuer],
                              ENTRY_MESSAGES.certificate.untitled(),
                            )}
                            subtitle={entryYears(
                              undefined,
                              entry?.date,
                              m.form_date_present(),
                            )}
                            store={form.store}
                            step="certificates"
                            index={index}
                            messages={ENTRY_MESSAGES.certificate}
                          />
                        )}
                      </form.Subscribe>
                    }
                  >
                    {/* useFieldGroup keeps its first path, so remount when the entry moves. */}
                    {isRecordOrMissing(entries[index]) ? (
                      <CertificateFields
                        key={index}
                        form={form}
                        fields={`certificates[${index}]`}
                      />
                    ) : (
                      <StoredValue value={entries[index]} />
                    )}
                  </EntryCard>
                )}
              </EntryList>
            );
          }}
        </form.Field>
      </div>
    );
  },
});
