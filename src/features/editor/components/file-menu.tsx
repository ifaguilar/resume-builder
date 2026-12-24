import { useStore } from "@tanstack/react-form";
import { ChevronDownIcon, Download, FileDown, PencilIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SetStateAction } from "react";

import {
  SaveFailedAnnouncer,
  SaveStatusMark,
} from "#/features/editor/components/save-status";
import { WIDE_BAR_QUERY } from "#/features/editor/constants";
import type { SaveStatus } from "#/features/editor/use-draft-autosave";
import { fileTitle } from "#/features/export/file-name";
import { useExportJson } from "#/features/resume-form/use-export-json";
import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { cleanFileName } from "#/features/resume/file-name";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { NoticeDialog } from "#/shared/components/notice-dialog";
import { StatusIcon } from "#/shared/components/status-icon";
import { Button } from "#/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/shared/components/ui/dropdown-menu";
import { Input } from "#/shared/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "#/shared/components/ui/tooltip";
import { useMediaQuery } from "#/shared/lib/use-media-query";
import { useValueStore } from "#/shared/lib/value-store";
import type { ValueStore } from "#/shared/lib/value-store";

function RenameField({
  name,
  automatic,
  onDone,
}: {
  name: string;
  automatic: string;
  onDone: (next: string | null) => void;
}) {
  const [text, setText] = useState(name);
  const doneRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  function finish(next: string | null) {
    if (!doneRef.current) {
      doneRef.current = true;
      onDone(next);
    }
  }

  return (
    <Input
      ref={inputRef}
      aria-label={m.editor_file_name_label()}
      placeholder={automatic}
      value={text}
      className="w-64 max-w-full text-center"
      onFocus={(event) => event.currentTarget.select()}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => finish(text)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          finish(text);
        } else if (event.key === "Escape") {
          event.preventDefault();
          finish(null);
        }
      }}
    />
  );
}

export function FileMenu({
  form,
  settings,
  saveStatus,
  onlyFailedSaves,
  onSettingsChange,
}: {
  form: ResumeForm;
  settings: Settings;
  saveStatus: ValueStore<SaveStatus>;
  onlyFailedSaves: boolean;
  onSettingsChange: (action: SetStateAction<Settings>) => void;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const status = useValueStore(saveStatus);
  const shownStatus = onlyFailedSaves && status !== "failed" ? "idle" : status;
  const pdf = useExportPdf(form, settings);
  const { exportJson } = useExportJson(form, settings);
  const [renaming, setRenaming] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const untitled = m.editor_file_untitled();
  const title = useStore(form.store, (state) =>
    fileTitle(state.values, settings, untitled),
  );
  const automatic = useStore(form.store, (state) =>
    fileTitle(state.values, { ...settings, fileName: undefined }, untitled),
  );

  function rename(next: string | null) {
    setRenaming(false);
    if (next !== null) {
      const cleaned = cleanFileName(next);
      const fileName =
        cleaned === "" || (!settings.fileName && cleaned === automatic)
          ? undefined
          : cleaned;
      if (fileName !== settings.fileName) {
        onSettingsChange((current) => ({ ...current, fileName }));
      }
    }
    requestAnimationFrame(() => triggerRef.current?.focus());
  }

  return (
    <>
      {renaming ? (
        <RenameField name={title} automatic={automatic} onDone={rename} />
      ) : (
        <DropdownMenu>
          <Tooltip>
            <TooltipTrigger
              render={
                <DropdownMenuTrigger
                  ref={triggerRef}
                  render={
                    <Button variant="ghost" size={compact ? "sm" : "default"} />
                  }
                  aria-label={m.editor_file_menu_label({ name: title })}
                  aria-busy={pdf.status === "busy"}
                  className="max-w-full min-w-0"
                />
              }
            >
              {pdf.status === "idle" ? null : (
                <StatusIcon status={pdf.status} icon={null} />
              )}
              <span className="truncate font-medium">{title}</span>
              <SaveStatusMark status={shownStatus} compact={compact} />
              <ChevronDownIcon
                aria-hidden
                className="shrink-0 text-muted-foreground"
              />
            </TooltipTrigger>
            <TooltipContent>{title}</TooltipContent>
          </Tooltip>
          <DropdownMenuContent align="center" className="w-56">
            <DropdownMenuItem onClick={() => setRenaming(true)}>
              <PencilIcon />
              {m.editor_file_rename()}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => void pdf.exportPdf()}>
              <FileDown />
              {m.export_pdf_button()}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={exportJson}>
              <Download />
              {m.export_json_button()}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <SaveFailedAnnouncer status={status} />
      <NoticeDialog notice={pdf.notice} onClose={pdf.clearNotice} />
    </>
  );
}
