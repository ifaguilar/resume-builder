import { useStore } from "@tanstack/react-form";

import {
  EntryCard,
  EntryHeader,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { FieldRows } from "#/features/resume-form/components/field-rows";
import type { FieldRenderers } from "#/features/resume-form/components/field-rows";
import { LabeledGroup } from "#/features/resume-form/components/labeled-group";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { entryTitle } from "#/features/resume-form/entry-title";
import {
  BASICS_LAYOUT,
  LOCATION_LAYOUT,
  PROFILE_LAYOUT,
} from "#/features/resume-form/field-layouts";
import type { LayoutName } from "#/features/resume-form/field-layouts";
import { CountryField } from "#/features/resume-form/fields/country-field";
import {
  StoredValue,
  StoredValueCard,
} from "#/features/resume-form/fields/stored-value-card";
import { TextField } from "#/features/resume-form/fields/text-field";
import {
  resumeFormOptions,
  withFieldGroup,
  withForm,
} from "#/features/resume-form/use-resume-form";
import type {
  Basics,
  Location,
  Profile,
} from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";
import { m } from "#/paraglide/messages.js";
import { FieldGroup } from "#/shared/components/ui/field";

const BASICS_FIELDS = {
  name: () => (
    <TextField
      label={m.form_name_label()}
      placeholder={m.form_name_placeholder()}
      autoComplete="name"
    />
  ),
  label: () => (
    <TextField
      label={m.form_headline_label()}
      placeholder={m.form_headline_placeholder()}
      description={m.form_headline_tip()}
    />
  ),
  email: () => (
    <TextField
      label={m.form_email_label()}
      placeholder={m.form_email_placeholder()}
      type="email"
      autoComplete="email"
    />
  ),
  phone: () => (
    <TextField
      label={m.form_phone_label()}
      type="tel"
      placeholder={m.form_phone_placeholder()}
      autoComplete="tel"
    />
  ),
  url: () => (
    <TextField
      label={m.form_website_label()}
      type="url"
      placeholder={m.form_website_placeholder()}
      autoComplete="url"
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof BASICS_LAYOUT>>;

const LOCATION_FIELDS = {
  city: () => (
    <TextField
      label={m.form_city_label()}
      placeholder={m.form_city_placeholder()}
    />
  ),
  region: () => (
    <TextField
      label={m.form_region_label()}
      placeholder={m.form_region_placeholder()}
    />
  ),
  countryCode: () => (
    <CountryField
      label={m.form_country_label()}
      placeholder={m.form_country_placeholder()}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof LOCATION_LAYOUT>>;

const PROFILE_FIELDS = {
  network: () => (
    <TextField
      label={m.form_network_label()}
      placeholder={m.form_network_placeholder()}
    />
  ),
  url: () => (
    <TextField
      label={m.form_profile_url_label()}
      type="url"
      placeholder={m.form_profile_url_placeholder()}
    />
  ),
} satisfies FieldRenderers<LayoutName<typeof PROFILE_LAYOUT>>;

const EMPTY_BASICS: Basics = {};
const EMPTY_LOCATION: Location = {};
const EMPTY_PROFILE: Profile = {};

const BasicsFields = withFieldGroup({
  defaultValues: EMPTY_BASICS,
  render: function BasicsFields({ group }) {
    return (
      <FieldRows
        rows={BASICS_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => BASICS_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

const LocationFields = withFieldGroup({
  defaultValues: EMPTY_LOCATION,
  render: function LocationFields({ group }) {
    return (
      <FieldRows
        rows={LOCATION_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => LOCATION_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

const ProfileFields = withFieldGroup({
  defaultValues: EMPTY_PROFILE,
  render: function ProfileFields({ group }) {
    return (
      <FieldRows
        rows={PROFILE_LAYOUT}
        renderField={(name) => (
          <group.AppField name={name}>
            {() => PROFILE_FIELDS[name]()}
          </group.AppField>
        )}
      />
    );
  },
});

export const BasicsSection = withForm({
  ...resumeFormOptions,
  render: function BasicsSection({ form }) {
    const basics: unknown = useStore(
      form.store,
      (state) => state.values.basics,
    );
    if (!isRecordOrMissing(basics)) {
      return (
        <FieldGroup className="flex flex-col gap-6">
          <SectionWarnings store={form.store} step="personal" />
          <StoredValueCard
            value={basics}
            onClear={() => form.setFieldValue("basics", undefined)}
          />
        </FieldGroup>
      );
    }

    return (
      <FieldGroup className="flex flex-col gap-6">
        <SectionWarnings store={form.store} step="personal" />
        <BasicsFields form={form} fields="basics" />

        <LabeledGroup title={m.form_location_title()}>
          <LocationFields form={form} fields="basics.location" />
        </LabeledGroup>

        <LabeledGroup title={m.form_profiles_title()}>
          <form.Field name="basics.profiles" mode="array">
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
              const profiles = field.state.value ?? [];
              return (
                <EntryList
                  count={profiles.length}
                  messages={ENTRY_MESSAGES.profile}
                  onAdd={() => field.pushValue({})}
                  onRemove={(index) => field.removeValue(index)}
                  onMove={(from, to) => field.moveValue(from, to)}
                >
                  {({ index, remove }) => (
                    <EntryCard
                      remove={
                        <form.Subscribe
                          selector={(state) =>
                            state.values.basics?.profiles?.[index]
                          }
                        >
                          {(profile) => (
                            <RemoveEntryButton
                              entry={profile}
                              entryName={entryTitle(
                                [profile?.network],
                                ENTRY_MESSAGES.profile.untitled(),
                              )}
                              messages={ENTRY_MESSAGES.profile}
                              onRemove={remove}
                            />
                          )}
                        </form.Subscribe>
                      }
                      header={
                        <form.Subscribe
                          selector={(state) =>
                            state.values.basics?.profiles?.[index]
                          }
                        >
                          {(profile) => (
                            <EntryHeader
                              title={entryTitle(
                                [profile?.network],
                                ENTRY_MESSAGES.profile.untitled(),
                              )}
                              messages={ENTRY_MESSAGES.profile}
                            />
                          )}
                        </form.Subscribe>
                      }
                    >
                      {isRecordOrMissing(profiles[index]) ? (
                        <ProfileFields
                          key={index}
                          form={form}
                          fields={`basics.profiles[${index}]`}
                        />
                      ) : (
                        <StoredValue value={profiles[index]} />
                      )}
                    </EntryCard>
                  )}
                </EntryList>
              );
            }}
          </form.Field>
        </LabeledGroup>
      </FieldGroup>
    );
  },
});
