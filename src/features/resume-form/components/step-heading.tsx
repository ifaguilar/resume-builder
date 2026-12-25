import { PencilIcon } from "lucide-react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { flushSync } from "react-dom";

import { ENTER_KEY, ESCAPE_KEY } from "#/features/resume-form/constants";
import { ADD_SECTION_STEP, STEP_TEXT } from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import { Input } from "#/shared/components/ui/input";

type HeadingProps = { step: StepId; headingId: string };

export type SectionRename = {
  title: string;
  defaultTitle: string;
  onRename: (text: string) => void;
};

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
  title,
  defaultTitle,
  onRename,
}: HeadingProps & SectionRename) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const pencilRef = useRef<HTMLButtonElement>(null);
  const open = useRef(false);

  function start() {
    open.current = true;
    flushSync(() => {
      setText(title);
      setEditing(true);
    });
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  function finish({ commit, refocus }: { commit: boolean; refocus: boolean }) {
    if (!open.current) {
      return;
    }
    open.current = false;
    if (commit) {
      onRename(text);
    }
    flushSync(() => setEditing(false));
    if (refocus) {
      pencilRef.current?.focus();
    }
  }

  if (editing) {
    return (
      <Input
        ref={inputRef}
        value={text}
        placeholder={defaultTitle}
        aria-label={m.form_section_title_label()}
        className="-ml-3 h-8 text-lg font-semibold md:text-lg"
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === ENTER_KEY) {
            event.preventDefault();
            finish({ commit: true, refocus: true });
          }
          if (event.key === ESCAPE_KEY) {
            finish({ commit: false, refocus: true });
          }
        }}
        onBlur={() => finish({ commit: true, refocus: false })}
      />
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-1">
      <StepTitle step={step} headingId={headingId}>
        {title}
      </StepTitle>
      <IconTooltip label={m.form_rename_section()}>
        <Button ref={pencilRef} variant="ghost" size="icon-sm" onClick={start}>
          <PencilIcon aria-hidden />
        </Button>
      </IconTooltip>
    </div>
  );
}

export function StepHeading({
  step,
  headingId,
  rename,
  gain,
}: HeadingProps & { rename?: SectionRename; gain?: ReactNode }) {
  return (
    <header className="flex flex-col gap-1">
      <div className="flex min-h-8 min-w-0 items-center gap-2">
        {step === ADD_SECTION_STEP ? (
          <div className="flex min-w-0 items-baseline gap-2">
            <StepTitle step={step} headingId={headingId}>
              {STEP_TEXT[step].title()}
              <span className="sr-only">{` (${m.form_optional()})`}</span>
            </StepTitle>
            <span
              aria-hidden
              className="shrink-0 text-sm text-muted-foreground"
            >
              {m.form_optional()}
            </span>
          </div>
        ) : rename === undefined ? (
          <StepTitle step={step} headingId={headingId}>
            {STEP_TEXT[step].title()}
          </StepTitle>
        ) : (
          <SectionTitle step={step} headingId={headingId} {...rename} />
        )}
        {gain}
      </div>
      <p className="text-sm text-muted-foreground">{STEP_TEXT[step].intro()}</p>
    </header>
  );
}
