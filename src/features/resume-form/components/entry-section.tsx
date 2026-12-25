import { useSelector } from "@tanstack/react-form";
import type { DeepValue } from "@tanstack/react-form";
import type { ReactNode } from "react";

import {
  CollapsibleEntryHeader,
  EntryCard,
  EntryHeader,
} from "#/features/resume-form/components/entry-card";
import { EntryList } from "#/features/resume-form/components/entry-list";
import { RemoveEntryButton } from "#/features/resume-form/components/remove-entry-button";
import { useEntryWarningCount } from "#/features/resume-form/components/use-entry-warning-count";
import { ENTRY_MESSAGES } from "#/features/resume-form/constants";
import { ENTRY_TITLES } from "#/features/resume-form/entry-titles";
import type { EntryKey } from "#/features/resume-form/entry-titles";
import { isEntrySection } from "#/features/resume-form/field-layouts";
import {
  StoredValue,
  StoredValueCard,
} from "#/features/resume-form/fields/stored-value-card";
import type { SectionStepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Resume } from "#/features/resume/resume-schema";
import {
  isListOrMissing,
  isRecordOrMissing,
} from "#/features/resume/stored-value";

type EntryOf<K extends EntryKey> = NonNullable<DeepValue<Resume, K>>[number];

const ENTRIES: {
  [K in EntryKey]: (resume: Resume) => readonly EntryOf<K>[] | undefined;
} = {
  work: (resume) => resume.work,
  education: (resume) => resume.education,
  skills: (resume) => resume.skills,
  projects: (resume) => resume.projects,
  languages: (resume) => resume.languages,
  certificates: (resume) => resume.certificates,
  "basics.profiles": (resume) => resume.basics?.profiles,
};

const PROFILES_STEP: SectionStepId = "personal";

type Collapse = { open: boolean; onOpenChange: (open: boolean) => void };

type EntryText<K extends EntryKey> = (entry: EntryOf<K> | undefined) => string;

type EntrySectionCardProps<K extends EntryKey> = {
  form: ResumeForm;
  name: K;
  index: number;
  subtitle?: EntryText<K>;
  collapse: Collapse;
  remove: () => void;
  children: ReactNode;
};

function EntrySectionCard<K extends EntryKey>({
  form,
  name,
  index,
  subtitle,
  collapse,
  remove,
  children,
}: EntrySectionCardProps<K>) {
  const entries = ENTRIES[name];
  const entry = useSelector(
    form.store,
    (state) => entries(state.values)?.[index],
  );
  const key: EntryKey = name;
  const messages = ENTRY_MESSAGES[key];
  const title = ENTRY_TITLES[key](entry);
  const warnings = useEntryWarningCount(
    form.store,
    isEntrySection(key) ? key : PROFILES_STEP,
    index,
  );

  return (
    <EntryCard
      collapse={subtitle === undefined ? undefined : collapse}
      remove={
        <RemoveEntryButton
          entry={entry}
          entryName={title}
          messages={messages}
          onRemove={remove}
        />
      }
      header={
        subtitle === undefined ? (
          <EntryHeader title={title} messages={messages} />
        ) : (
          <CollapsibleEntryHeader
            title={title}
            subtitle={subtitle(entry)}
            warnings={warnings}
            messages={messages}
          />
        )
      }
    >
      {children}
    </EntryCard>
  );
}

type EntrySectionProps<K extends EntryKey> = {
  form: ResumeForm;
  name: K;
  subtitle?: EntryText<K>;
  otherAdd?: { label: string; entry: EntryOf<K> };
  renderFields: (index: number, entry: unknown) => ReactNode;
};

export function EntrySection<K extends EntryKey>({
  form,
  name,
  subtitle,
  otherAdd,
  renderFields,
}: EntrySectionProps<K>) {
  const key: EntryKey = name;
  return (
    <form.Field name={key} mode="array">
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
            revealKey={key}
            count={entries.length}
            messages={ENTRY_MESSAGES[key]}
            onAdd={() => field.pushValue({})}
            otherAdd={
              otherAdd && {
                label: otherAdd.label,
                onAdd: () => field.pushValue(otherAdd.entry),
              }
            }
            onRemove={(index) => field.removeValue(index)}
            onMove={(from, to) => field.moveValue(from, to)}
          >
            {({ index, remove, collapse }) => (
              <EntrySectionCard
                form={form}
                name={name}
                index={index}
                subtitle={subtitle}
                collapse={collapse}
                remove={remove}
              >
                {isRecordOrMissing(entries[index]) ? (
                  renderFields(index, entries[index])
                ) : (
                  <StoredValue value={entries[index]} />
                )}
              </EntrySectionCard>
            )}
          </EntryList>
        );
      }}
    </form.Field>
  );
}
