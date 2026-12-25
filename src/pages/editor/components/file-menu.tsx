import { useSelector } from "@tanstack/react-form";
import { ChevronDownIcon, Download, FileDown, PencilIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SetStateAction } from "react";
import { flushSync } from "react-dom";

import { fileTitle } from "#/features/export/file-name";
import { useExportJson } from "#/features/resume-form/use-export-json";
import { useExportPdf } from "#/features/resume-form/use-export-pdf";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { cleanFileName } from "#/features/resume/file-name";
import type { Settings } from "#/features/resume/settings-schema";
import {
  SaveFailedAnnouncer,
  SaveStatusMark,
} from "#/pages/editor/components/save-status";
import { WIDE_BAR_QUERY } from "#/pages/editor/constants";
import type { SaveStatus } from "#/pages/editor/use-draft-autosave";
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
import { ENTER_KEY, ESCAPE_KEY } from "#/shared/constants";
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
  onDone: (next: string | null, refocus: boolean) => void;
}) {
  const [text, setText] = useState(name);
  const doneRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function finish(next: string | null, refocus: boolean) {
    if (!doneRef.current) {
      doneRef.current = true;
      onDone(next, refocus);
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
      onBlur={() => finish(text, false)}
      onKeyDown={(event) => {
        if (event.key === ENTER_KEY) {
          event.preventDefault();
          finish(text, true);
        } else if (event.key === ESCAPE_KEY) {
          event.preventDefault();
          finish(null, true);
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
  const renamePendingRef = useRef(false);
  const untitled = m.editor_file_untitled();
  const title = useSelector(form.store, (state) =>
    fileTitle(state.values, settings, untitled),
  );
  const automatic = useSelector(form.store, (state) =>
    fileTitle(state.values, { ...settings, fileName: undefined }, untitled),
  );

  function handleMenuOpenChange(open: boolean) {
    if (open) {
      renamePendingRef.current = false;
    }
  }

  function handleMenuOpenChangeComplete(open: boolean) {
    if (!open && renamePendingRef.current) {
      setRenaming(true);
    }
  }

  function rename(next: string | null, refocus: boolean) {
    flushSync(() => setRenaming(false));
    renamePendingRef.current = false;
    if (refocus) {
      triggerRef.current?.focus();
    }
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
  }

  return (
    <>
      {renaming ? (
        <RenameField name={title} automatic={automatic} onDone={rename} />
      ) : (
        <DropdownMenu
          onOpenChange={handleMenuOpenChange}
          onOpenChangeComplete={handleMenuOpenChangeComplete}
        >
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
          <DropdownMenuContent
            align="center"
            className="w-56"
            finalFocus={() => !renamePendingRef.current}
          >
            <DropdownMenuItem
              onClick={() => {
                renamePendingRef.current = true;
              }}
            >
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
