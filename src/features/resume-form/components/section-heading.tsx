import { PencilIcon } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { SectionMenu } from "#/features/resume-form/components/section-menu";
import type { SectionMenuProps } from "#/features/resume-form/components/section-menu";
import { m } from "#/paraglide/messages.js";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import { Button } from "#/shared/components/ui/button";
import { Input } from "#/shared/components/ui/input";
import { ENTER_KEY, ESCAPE_KEY } from "#/shared/constants";

export type SectionRename = {
  title: string;
  defaultTitle: string;
  onRename: (text: string) => void;
};

function RenamableHeading({
  rename: { title, defaultTitle, onRename },
  ...menu
}: SectionMenuProps & { rename: SectionRename }) {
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
        className="-ml-3 px-3 text-2xl font-semibold tracking-tight md:text-2xl"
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
    <>
      <SectionMenu {...menu} />
      <IconTooltip label={m.form_rename_section()}>
        <Button
          ref={pencilRef}
          variant="ghost"
          size="icon-sm"
          className="shrink-0 text-muted-foreground hover:text-foreground"
          onClick={start}
        >
          <PencilIcon aria-hidden />
        </Button>
      </IconTooltip>
    </>
  );
}

export function SectionHeading({
  rename,
  ...menu
}: SectionMenuProps & { rename?: SectionRename }) {
  return (
    <div className="flex h-16 shrink-0 items-center gap-1 border-b border-transparent px-3 transition-colors has-[+[data-overflow-y-start]]:border-border @lg/form:px-6">
      {rename === undefined ? (
        <SectionMenu {...menu} />
      ) : (
        <RenamableHeading rename={rename} {...menu} />
      )}
    </div>
  );
}
