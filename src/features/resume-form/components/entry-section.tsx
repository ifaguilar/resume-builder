import { useStore } from "@tanstack/react-form";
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
import type { EntryMessages } from "#/features/resume-form/constants";
import { isEntrySection } from "#/features/resume-form/field-layouts";
import type { EntrySectionId } from "#/features/resume-form/field-layouts";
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

type EntryKey = EntrySectionId | "basics.profiles";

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
  messages: EntryMessages;
  title: EntryText<K>;
  subtitle?: EntryText<K>;
  collapse: Collapse;
  remove: () => void;
  children: ReactNode;
};

function EntrySectionCard<K extends EntryKey>({
  form,
  name,
  index,
  messages,
  title,
  subtitle,
  collapse,
  remove,
  children,
}: EntrySectionCardProps<K>) {
  const entries = ENTRIES[name];
  const entry = useStore(form.store, (state) => entries(state.values)?.[index]);
  const entryTitle = title(entry);
  const key: EntryKey = name;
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
          entryName={entryTitle}
          messages={messages}
          onRemove={remove}
        />
      }
      header={
        subtitle === undefined ? (
          <EntryHeader title={entryTitle} messages={messages} />
        ) : (
          <CollapsibleEntryHeader
            title={entryTitle}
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
  messages: EntryMessages;
  title: EntryText<K>;
  subtitle?: EntryText<K>;
  otherAdd?: { label: string; entry: EntryOf<K> };
  renderFields: (index: number, entry: unknown) => ReactNode;
};

export function EntrySection<K extends EntryKey>({
  form,
  name,
  messages,
  title,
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
            count={entries.length}
            messages={messages}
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
                messages={messages}
                title={title}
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
