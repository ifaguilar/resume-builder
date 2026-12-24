import { getRouteApi, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Download,
  FilePlusIcon,
  FileTextIcon,
  RotateCcwIcon,
  SparklesIcon,
  Upload,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { RefObject } from "react";

import { blankDraft } from "#/features/editor/blank-draft";
import {
  DEFAULT_EDITOR_VIEW,
  WIDE_BAR_QUERY,
} from "#/features/editor/constants";
import type { Replacement } from "#/features/editor/constants";
import { JSON_FILE_ACCEPT } from "#/features/import/constants";
import { useJsonFilePicker } from "#/features/import/use-import-json";
import type { PickedFile } from "#/features/import/use-import-json";
import { hasResumeContent } from "#/features/resume-form/has-content";
import { DEFAULT_STEP } from "#/features/resume-form/steps";
import { useExportJson } from "#/features/resume-form/use-export-json";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { BACKGROUND_SECTION_IDS } from "#/features/resume/constants";
import type { BackgroundSectionId } from "#/features/resume/constants";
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
import { Checkbox } from "#/shared/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldTitle,
} from "#/shared/components/ui/field";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "#/shared/components/ui/item";
import type { DEMO_PATH, EDITOR_PATH } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const editorRoute = getRouteApi("/_editor");

type Step =
  | { kind: "choose" }
  | { kind: "questions" }
  | { kind: "confirmBlank" }
  | { kind: "confirmSample"; sample: Draft }
  | { kind: "confirmImport"; draft: Draft; fileName: string }
  | { kind: "error"; message: string };

const CHOOSE: Step = { kind: "choose" };
const QUESTIONS: Step = { kind: "questions" };

const SECTION_QUESTIONS = {
  work: {
    label: m.editor_new_sections_work,
    hint: m.editor_new_sections_work_hint,
  },
  education: {
    label: m.editor_new_sections_education,
    hint: m.editor_new_sections_education_hint,
  },
} as const satisfies Record<
  BackgroundSectionId,
  { label: () => string; hint: () => string }
>;

function SectionQuestion({
  id,
  checked,
  onCheckedChange,
}: {
  id: BackgroundSectionId;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const inputId = useId();
  const labelId = useId();
  const hintId = useId();
  const { label, hint } = SECTION_QUESTIONS[id];
  return (
    <FieldLabel htmlFor={inputId}>
      <Field orientation="horizontal">
        <Checkbox
          id={inputId}
          checked={checked}
          aria-labelledby={labelId}
          aria-describedby={hintId}
          onCheckedChange={onCheckedChange}
        />
        <FieldContent>
          <FieldTitle id={labelId}>{label()}</FieldTitle>
          <FieldDescription id={hintId}>{hint()}</FieldDescription>
        </FieldContent>
      </Field>
    </FieldLabel>
  );
}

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
  sample,
  homePath,
  triggerRef,
  onImportPdf,
  onReplace,
}: {
  form: ResumeForm;
  settings: Settings;
  sample: Draft | undefined;
  homePath: typeof EDITOR_PATH | typeof DEMO_PATH;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onImportPdf: (() => void) | undefined;
  onReplace: (draft: Draft, replacement: Replacement) => void;
}) {
  const compact = !useMediaQuery(WIDE_BAR_QUERY);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>(CHOOSE);
  const [sections, setSections] = useState<BackgroundSectionId[]>([
    ...BACKGROUND_SECTION_IDS,
  ]);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const leavingRef = useRef(false);
  const navigate = useNavigate();
  const search = editorRoute.useSearch();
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
      leavingRef.current = false;
      setStep(CHOOSE);
    }
  }

  function startOver(draft: Draft, replacement: Replacement) {
    setOpen(false);
    void navigate({
      to: homePath,
      search: (prev) => ({
        ...prev,
        step: DEFAULT_STEP,
        view: DEFAULT_EDITOR_VIEW,
      }),
      replace: true,
    });
    onReplace(draft, replacement);
  }

  function startBlank() {
    startOver(blankDraft(form.state.values, settings, sections), "new");
  }

  function chooseSample(draft: Draft) {
    if (needsConfirm) {
      setStep({ kind: "confirmSample", sample: draft });
    } else {
      startOver(draft, "sample");
    }
  }

  function choosePdf(openPage: () => void) {
    leavingRef.current = true;
    setOpen(false);
    openPage();
  }

  function importDraft(draft: Draft) {
    setOpen(false);
    void navigate({ to: homePath, search, replace: true });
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
    setSections([...BACKGROUND_SECTION_IDS]);
    setStep(QUESTIONS);
  }

  function toggleSection(id: BackgroundSectionId, checked: boolean) {
    setSections((current) =>
      BACKGROUND_SECTION_IDS.filter((section) =>
        section === id ? checked : current.includes(section),
      ),
    );
  }

  const needsConfirm = hasResumeContent(form.state.values);

  function answerQuestions() {
    if (needsConfirm) {
      setStep({ kind: "confirmBlank" });
    } else {
      startBlank();
    }
  }

  function backTo(target: Step) {
    return (
      <Button variant="outline" onClick={() => setStep(target)}>
        <ArrowLeftIcon data-icon="inline-start" />
        {m.editor_new_back()}
      </Button>
    );
  }
  const backButton = backTo(CHOOSE);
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
              {onImportPdf ? (
                <Choice
                  icon={SparklesIcon}
                  title={m.editor_new_pdf()}
                  description={m.editor_new_pdf_hint()}
                  onClick={() => choosePdf(onImportPdf)}
                />
              ) : null}
              {sample ? (
                <Choice
                  icon={RotateCcwIcon}
                  title={m.editor_new_sample()}
                  description={m.editor_new_sample_hint()}
                  onClick={() => chooseSample(sample)}
                />
              ) : null}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>{m.shared_cancel()}</AlertDialogCancel>
            </AlertDialogFooter>
          </>
        );
      case "questions":
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle ref={titleRef} tabIndex={-1}>
                {m.editor_new_sections_title()}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {m.editor_new_sections_description()}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <FieldGroup className="gap-2">
              {BACKGROUND_SECTION_IDS.map((id) => (
                <SectionQuestion
                  key={id}
                  id={id}
                  checked={sections.includes(id)}
                  onCheckedChange={(checked) => toggleSection(id, checked)}
                />
              ))}
            </FieldGroup>
            <AlertDialogFooter>
              {backButton}
              {needsConfirm ? (
                <Button onClick={answerQuestions}>
                  {m.editor_new_next()}
                  <ArrowRightIcon data-icon="inline-end" />
                </Button>
              ) : (
                <Button onClick={answerQuestions}>
                  <FilePlusIcon data-icon="inline-start" />
                  {m.editor_new_blank_confirm()}
                </Button>
              )}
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
              {backTo(QUESTIONS)}
              <DestructiveAction onClick={startBlank}>
                <FilePlusIcon data-icon="inline-start" />
                {m.editor_new_blank_confirm()}
              </DestructiveAction>
            </AlertDialogFooter>
          </>
        );
      case "confirmSample":
        return (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle ref={titleRef} tabIndex={-1}>
                {m.editor_new_sample_title()}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {m.editor_new_sample_description()}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              {exportFirstButton}
              {backButton}
              <DestructiveAction
                onClick={() => startOver(step.sample, "sample")}
              >
                <RotateCcwIcon data-icon="inline-start" />
                {m.editor_new_sample_confirm()}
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
            ref={triggerRef}
            render={<Button variant="ghost" size="icon-lg" />}
          >
            <FilePlusIcon />
          </AlertDialogTrigger>
        </IconTooltip>
      ) : (
        <AlertDialogTrigger
          ref={triggerRef}
          render={<Button variant="outline" size="sm" />}
        >
          <FilePlusIcon data-icon="inline-start" />
          {m.editor_new_button()}
        </AlertDialogTrigger>
      )}
      <AlertDialogContent finalFocus={() => !leavingRef.current}>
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
