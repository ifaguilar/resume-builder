import { getRouteApi } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  Download,
  FilePlusIcon,
  FileTextIcon,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { blankDraft } from "#/features/editor/blank-draft";
import {
  DEFAULT_EDITOR_VIEW,
  WIDE_BAR_QUERY,
} from "#/features/editor/constants";
import type { Replacement } from "#/features/editor/constants";
import { useExportJson } from "#/features/export/use-export-json";
import { JSON_FILE_ACCEPT } from "#/features/import/constants";
import { useJsonFilePicker } from "#/features/import/use-import-json";
import type { PickedFile } from "#/features/import/use-import-json";
import { hasResumeContent } from "#/features/resume-form/has-content";
import { DEFAULT_STEP } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import type { Draft } from "#/features/storage/draft-format";
import { m } from "#/paraglide/messages.js";
import { DestructiveAction } from "#/shared/components/destructive-action";
import { IconTooltip } from "#/shared/components/icon-tooltip";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "#/shared/components/ui/alert-dialog";
import { Button } from "#/shared/components/ui/button";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/");

type Step =
  | { kind: "choose" }
  | { kind: "confirmBlank" }
  | { kind: "confirmImport"; draft: Draft; fileName: string }
  | { kind: "error"; message: string };

const CHOOSE: Step = { kind: "choose" };

function Choice({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  return (
    <Item
      variant="outline"
      size="sm"
      render={
        <button
          type="button"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          onClick={onClick}
        />
      }
      className="text-left hover:bg-muted/50"
    >
      <ItemMedia className="size-10 rounded-lg bg-muted text-foreground">
        <Icon aria-hidden className="size-5" />
      </ItemMedia>
      <ItemContent>
        <ItemTitle id={titleId}>{title}</ItemTitle>
        <ItemDescription id={descriptionId} className="line-clamp-none">
          {description}
        </ItemDescription>
      </ItemContent>
    </Item>
  );
}

export function NewFileDialog({
  form,
  settings,
  onReplace,
}: {
  form: ResumeForm;
  settings: Settings;
  onReplace: (draft: Draft, replacement: Replacement) => void;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>(CHOOSE);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const navigate = editorRoute.useNavigate();
  const { exportJson } = useExportJson(form, settings);
  const picker = useJsonFilePicker(handlePick);

  useEffect(() => {
    if (open && step.kind !== "choose") {
      titleRef.current?.focus();
    }
  }, [open, step]);

  function changeOpen(next: boolean) {
    setOpen(next);
    if (next) {
      setStep(CHOOSE);
    }
  }

  function startBlank() {
    setOpen(false);
    void navigate({
      search: (prev) => ({
        ...prev,
        step: DEFAULT_STEP,
        view: DEFAULT_EDITOR_VIEW,
      }),
      replace: true,
    });
    onReplace(blankDraft(form.state.values, settings), "new");
  }

  function importDraft(draft: Draft) {
    setOpen(false);
    onReplace(draft, "import");
  }

  function handlePick({ name, result }: PickedFile) {
    if (!result.ok) {
      setStep({ kind: "error", message: result.message });
    } else if (hasResumeContent(form.state.values)) {
      setStep({ kind: "confirmImport", draft: result.draft, fileName: name });
    } else {
      importDraft(result.draft);
    }
  }

  function chooseBlank() {
    if (hasResumeContent(form.state.values)) {
      setStep({ kind: "confirmBlank" });
    } else {
      startBlank();
    }
  }

  const backButton = (
    <Button variant="outline" onClick={() => setStep(CHOOSE)}>
      <ArrowLeftIcon data-icon="inline-start" />
      {m.editor_new_back()}
    </Button>
  );
  const exportFirstButton = (
    <Button variant="outline" className="sm:mr-auto" onClick={exportJson}>
      <Download data-icon="inline-start" />
      {m.shared_export_json_first()}
    </Button>
  );

  function content() {
    switch (step.kind) {
      case "choose":
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{m.editor_new_title()}</AlertDialogTitle>
              <AlertDialogDescription>
                {m.editor_new_description()}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex flex-col gap-2">
              <Choice
                icon={FileTextIcon}
                title={m.editor_new_blank()}
                description={m.editor_new_blank_hint()}
                onClick={chooseBlank}
              />
              <Choice
                icon={Upload}
                title={m.import_json_button()}
                description={m.editor_new_import_hint()}
                onClick={picker.pick}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            </AlertDialogFooter>
          </>
        );
      case "confirmBlank":
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle ref={titleRef} tabIndex={-1}>
                {m.editor_new_blank_title()}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {m.editor_new_blank_description()}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {exportFirstButton}
              {backButton}
              <DestructiveAction onClick={startBlank}>
                <FilePlusIcon data-icon="inline-start" />
                {m.editor_new_blank_confirm()}
              </DestructiveAction>
            </AlertDialogFooter>
          </>
        );
      case "confirmImport":
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle ref={titleRef} tabIndex={-1}>
                {m.import_replace_title()}
              </AlertDialogTitle>
              <AlertDialogDescription className="wrap-break-word">
                {m.import_replace_description({ file: step.fileName })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {exportFirstButton}
              {backButton}
              <DestructiveAction onClick={() => importDraft(step.draft)}>
                <Upload data-icon="inline-start" />
                {m.import_replace_confirm()}
              </DestructiveAction>
            </AlertDialogFooter>
          </>
        );
      default:
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle ref={titleRef} tabIndex={-1}>
                {m.import_error_title()}
              </AlertDialogTitle>
              <AlertDialogDescription>{step.message}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {backButton}
              <Button onClick={picker.pick}>
                <Upload data-icon="inline-start" />
                {m.import_error_retry()}
              </Button>
            </AlertDialogFooter>
          </>
        );
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      {compact ? (
        <IconTooltip label={m.editor_new_button()}>
          <AlertDialogTrigger
            render={<Button variant="ghost" size="icon-lg" />}
          >
            <FilePlusIcon />
          </AlertDialogTrigger>
        </IconTooltip>
      ) : (
        <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
          <FilePlusIcon data-icon="inline-start" />
          {m.editor_new_button()}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent>
        {content()}
        <input
          ref={picker.inputRef}
          type="file"
          accept={JSON_FILE_ACCEPT}
          className="hidden"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => void picker.handleFile(event)}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}
