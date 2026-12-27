import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { evaluate, useSelector } from "@tanstack/react-form";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { memo, useCallback, useEffect, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { completeness, fieldGains } from "#/features/resume-form/completeness";
import type { CompletenessItem } from "#/features/resume-form/completeness";
import { BasicsSection } from "#/features/resume-form/components/basics-section";
import { CertificatesSection } from "#/features/resume-form/components/certificates-section";
import { DownloadButton } from "#/features/resume-form/components/download-button";
import { EducationSection } from "#/features/resume-form/components/education-section";
import { EntryRevealContext } from "#/features/resume-form/components/entry-reveal-context";
import type { EntryRevealers } from "#/features/resume-form/components/entry-reveal-context";
import { FieldGainsContext } from "#/features/resume-form/components/field-gains-context";
import { FinishPage } from "#/features/resume-form/components/finish-page";
import {
  focusItem,
  revealItem,
} from "#/features/resume-form/components/focus-item";
import { LanguagesSection } from "#/features/resume-form/components/languages-section";
import { ProjectsSection } from "#/features/resume-form/components/projects-section";
import { RemoveSectionButton } from "#/features/resume-form/components/remove-section-button";
import { SectionFooter } from "#/features/resume-form/components/section-footer";
import { SectionHeading } from "#/features/resume-form/components/section-heading";
import type { SectionRename } from "#/features/resume-form/components/section-heading";
import { SectionWarnings } from "#/features/resume-form/components/section-warnings";
import { SkillsSection } from "#/features/resume-form/components/skills-section";
import { StepChecklist } from "#/features/resume-form/components/step-checklist";
import { StillMissing } from "#/features/resume-form/components/still-missing";
import { SummarySection } from "#/features/resume-form/components/summary-section";
import { useStepStatuses } from "#/features/resume-form/components/use-step-statuses";
import { WorkSection } from "#/features/resume-form/components/work-section";
import {
  withAddedSection,
  withoutSection,
} from "#/features/resume-form/optional-sections";
import {
  DEFAULT_STEP,
  FINISH_STEP,
  FORM_STEPS,
  isOptionalStep,
  shownSteps,
  STEP_TEXT,
  stepCvSection,
} from "#/features/resume-form/steps";
import type { SectionStepId, StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { OptionalSectionId } from "#/features/resume/constants";
import { withSectionTitle } from "#/features/resume/section-settings";
import type { Settings } from "#/features/resume/settings-schema";
import { ScrollArea } from "#/shared/components/ui/scroll-area";
import { DESKTOP_QUERY } from "#/shared/constants";
import { useMediaQuery } from "#/shared/lib/use-media-query";

const STEP_COMPONENTS = {
  personal: BasicsSection,
  summary: SummarySection,
  skills: SkillsSection,
  languages: LanguagesSection,
  work: WorkSection,
  projects: ProjectsSection,
  education: EducationSection,
  certificates: CertificatesSection,
} satisfies Record<SectionStepId, unknown>;

const editorRoute = getRouteApi("/_editor");

const StepBody = memo(function StepBody({
  step,
  form,
  addedSections,
  onRemove,
}: {
  step: SectionStepId;
  form: ResumeForm;
  addedSections: Settings["addedSections"];
  onRemove: (section: OptionalSectionId) => void;
}) {
  const Step = STEP_COMPONENTS[step];
  return (
    <>
      <p className="text-sm text-pretty text-muted-foreground">
        {STEP_TEXT[step].intro()}
      </p>
      <StepChecklist
        store={form.store}
        step={step}
        addedSections={addedSections}
      />
      <SectionWarnings store={form.store} step={step} />
      <Step form={form} />
      {isOptionalStep(step) ? (
        <div className="flex border-t pt-4">
          <RemoveSectionButton form={form} section={step} onRemove={onRemove} />
        </div>
      ) : null}
    </>
  );
});

export function FormPanel({
  form,
  settings,
  onSettingsChange,
  onOpenDesign,
}: {
  form: ResumeForm;
  settings: Settings;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
  onOpenDesign: () => void;
}) {
  const { step } = editorRoute.useSearch();
  const { sections, addedSections } = settings;
  const steps = shownSteps({ sections, addedSections });
  const active = steps.includes(step) ? step : DEFAULT_STEP;
  const navigate = useNavigate();
  const statuses = useStepStatuses(form.store, addedSections);
  const meta = useSelector(form.store, (state) => state.values.meta);
  const defaultTitles = cvWords(cvLanguage({ meta })).sectionTitles;
  const panelRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(active);
  const wantedItem = useRef<CompletenessItem>(undefined);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const [shown, setShown] = useState({ step: active, slide: "" });
  if (shown.step !== active) {
    const back = steps.indexOf(active) < steps.indexOf(shown.step);
    setShown({
      step: active,
      slide: cn(
        "animate-in duration-250 fade-in",
        back ? "slide-in-from-left-4.5" : "slide-in-from-right-4.5",
      ),
    });
  }
  const [revealers] = useState<EntryRevealers>(() => new Map());
  const gains = useSelector(
    form.store,
    (state) => fieldGains(completeness(state.values, addedSections).items),
    { compare: evaluate },
  );

  useEffect(() => {
    if (shownStep.current === active) {
      return;
    }
    shownStep.current = active;
    const panel = panelRef.current;
    const item = wantedItem.current;
    wantedItem.current = undefined;
    panel
      ?.querySelector("[data-slot=scroll-area-viewport]")
      ?.scrollTo({ top: 0 });
    const section = panel?.querySelector(`[data-step-section="${active}"]`);
    if (section && item?.step === active) {
      focusItem(section, item);
      return;
    }
    panel
      ?.querySelector<HTMLElement>('[data-slot="section-menu"]')
      ?.focus({ preventScroll: true });
  }, [active]);

  const select = useCallback(
    (next: StepId) =>
      void navigate({
        to: ".",
        search: (prev) => ({ ...prev, step: next }),
        replace: true,
      }),
    [navigate],
  );

  function add(section: OptionalSectionId) {
    onSettingsChange((current) => withAddedSection(current, section));
    select(section);
  }

  function openItem(item: CompletenessItem) {
    revealItem(item, revealers);
    wantedItem.current = item;
    select(item.step);
  }

  const remove = useCallback(
    (section: OptionalSectionId) => {
      onSettingsChange((current) => withoutSection(current, section));
      select(FINISH_STEP);
    },
    [onSettingsChange, select],
  );

  function renameFor(formStep: StepId): SectionRename | undefined {
    const section = stepCvSection(formStep);
    if (section === undefined) {
      return undefined;
    }
    const defaultTitle = defaultTitles[section];
    return {
      title:
        settings.sections.find(({ id }) => id === section)?.title ??
        defaultTitle,
      defaultTitle,
      onRename: (text) =>
        onSettingsChange((current) =>
          withSectionTitle(current, section, text, defaultTitle),
        ),
    };
  }

  function titleOf(formStep: StepId): string {
    return renameFor(formStep)?.title ?? STEP_TEXT[formStep].title();
  }

  function footer(className: string) {
    return (
      <SectionFooter
        steps={steps}
        title={titleOf}
        active={active}
        onSelect={select}
        last={<DownloadButton form={form} settings={settings} />}
        className={className}
      />
    );
  }

  return (
    <div
      ref={panelRef}
      className="@container/form flex h-full flex-col bg-panel"
    >
      <SectionHeading
        rename={renameFor(active)}
        steps={steps}
        title={titleOf}
        active={active}
        statuses={statuses}
        onSelect={select}
      />
      <EntryRevealContext value={revealers}>
        <FieldGainsContext value={gains}>
          <ScrollArea className="min-h-0 flex-1">
            <ScrollAreaPrimitive.Content className="min-w-0! px-3 pt-1 pb-6 @lg/form:px-6">
              {FORM_STEPS.map((formStep) => {
                return (
                  <section
                    key={formStep}
                    data-step-section={formStep}
                    hidden={formStep !== active}
                    aria-label={titleOf(formStep)}
                    className={cn(
                      "flex flex-col gap-6 pb-6",
                      formStep === FINISH_STEP && "gap-8",
                      formStep === active && shown.slide,
                    )}
                  >
                    {formStep === FINISH_STEP ? (
                      <>
                        <StillMissing
                          store={form.store}
                          addedSections={addedSections}
                          steps={steps}
                          title={titleOf}
                          onOpen={openItem}
                        />
                        <FinishPage
                          form={form}
                          settings={settings}
                          onAdd={add}
                          onOpenDesign={onOpenDesign}
                        />
                      </>
                    ) : (
                      <StepBody
                        step={formStep}
                        form={form}
                        addedSections={addedSections}
                        onRemove={remove}
                      />
                    )}
                  </section>
                );
              })}
              {desktop ? null : footer("mt-2")}
            </ScrollAreaPrimitive.Content>
          </ScrollArea>
        </FieldGainsContext>
      </EntryRevealContext>
      {desktop
        ? footer("border-t bg-background px-3 py-3 @lg/form:px-6")
        : null}
    </div>
  );
}
