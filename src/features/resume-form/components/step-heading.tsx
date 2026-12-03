import { PencilIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";

import { withSectionTitle } from "#/features/design/section-settings";
import { ENTER_KEY, ESCAPE_KEY } from "#/features/resume-form/constants";
import {
  ADD_SECTION_STEP,
  STEP_CV_SECTIONS,
  STEP_TEXT,
} from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import type { CvSectionId } from "#/features/resume/constants";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import { Input } from "#/shared/components/ui/input";

type HeadingProps = { step: StepId; headingId: string };

// Focused by the form panel when its step opens.
function StepTitle({
  step,
  headingId,
  children,
}: HeadingProps & { children: ReactNode }) {
  return (
    <h2
      id={headingId}
      data-step-heading={step}
      tabIndex={-1}
      className="min-w-0 truncate text-lg font-semibold outline-none"
    >
      {children}
    </h2>
  );
}

function SectionTitle({
  step,
  headingId,
  section,
  settings,
  defaultTitle,
  onSettingsChange,
}: HeadingProps & {
  section: CvSectionId;
  settings: Settings;
  defaultTitle: string;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
}) {
  const title =
    settings.sections.find(({ id }) => id === section)?.title ?? defaultTitle;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);
  const started = useRef(false);
  // Escape removes the field, and a browser may then send it a blur that
  // must not save the text Escape just discarded.
  const open = useRef(false);

  // The field and the pencil swap places, so focus follows whichever shows.
  useEffect(() => {
    if (editing) {
      started.current = true;
      open.current = true;
      inputRef.current?.focus();
      inputRef.current?.select();
    } else if (started.current) {
      started.current = false;
      pencilRef.current?.focus();
    }
  }, [editing]);

  function finish(commit: boolean) {
    if (!open.current) {
      return;
    }
    open.current = false;
    if (commit) {
      onSettingsChange((current) =>
        withSectionTitle(current, section, text, defaultTitle),
      );
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <Input
        ref={inputRef}
        value={text}
        placeholder={defaultTitle}
        aria-label={m.form_section_title_label()}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === ENTER_KEY) {
            event.preventDefault();
            finish(true);
          }
          if (event.key === ESCAPE_KEY) {
            finish(false);
          }
        }}
        onBlur={() => finish(true)}
      />
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
      <StepTitle step={step} headingId={headingId}>
        {title}
      </StepTitle>
      <IconTooltip label={m.form_rename_section()}>
        <Button
          ref={pencilRef}
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setText(title);
            setEditing(true);
          }}
        >
          <PencilIcon aria-hidden />
        </Button>
      </IconTooltip>
    </div>
  );
}

export function StepHeading({
  step,
  headingId,
  settings,
  defaultTitles,
  onSettingsChange,
}: HeadingProps & {
  settings: Settings;
  defaultTitles: Record<CvSectionId, string>;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
}) {
  const section = STEP_CV_SECTIONS[step];

  return (
    <header className="flex flex-col gap-1">
      {step === ADD_SECTION_STEP ? (
        <div className="flex min-w-0 items-baseline gap-2">
          <StepTitle step={step} headingId={headingId}>
            {STEP_TEXT[step].title()}
            <span className="sr-only">{` (${m.form_optional()})`}</span>
          </StepTitle>
          <span aria-hidden className="shrink-0 text-sm text-muted-foreground">
            {m.form_optional()}
          </span>
        </div>
      ) : section === undefined ? (
        <StepTitle step={step} headingId={headingId}>
          {STEP_TEXT[step].title()}
        </StepTitle>
      ) : (
        <SectionTitle
          step={step}
          headingId={headingId}
          section={section}
          settings={settings}
          defaultTitle={defaultTitles[section]}
          onSettingsChange={onSettingsChange}
        />
      )}
      <p className="text-sm text-muted-foreground">{STEP_TEXT[step].intro()}</p>
    </header>
  );
}
