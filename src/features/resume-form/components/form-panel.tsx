import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { useStore } from "@tanstack/react-form";
import { getRouteApi } from "@tanstack/react-router";
import { memo, useCallback, useEffect, useId, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { withSectionTitle } from "#/features/design/section-settings";
import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { AddSectionPage } from "#/features/resume-form/components/add-section-page";
import { BasicsSection } from "#/features/resume-form/components/basics-section";
import { CertificatesSection } from "#/features/resume-form/components/certificates-section";
import { DownloadPdfButton } from "#/features/resume-form/components/download-pdf-button";
import { EducationSection } from "#/features/resume-form/components/education-section";
import { EntryRevealContext } from "#/features/resume-form/components/entry-reveal-context";
import type { EntryRevealers } from "#/features/resume-form/components/entry-reveal-context";
import { LanguagesSection } from "#/features/resume-form/components/languages-section";
import { ProjectsSection } from "#/features/resume-form/components/projects-section";
import { RemoveSectionButton } from "#/features/resume-form/components/remove-section-button";
import { SkillsSection } from "#/features/resume-form/components/skills-section";
import { StepHeading } from "#/features/resume-form/components/step-heading";
import type { SectionRename } from "#/features/resume-form/components/step-heading";
import { StepNav } from "#/features/resume-form/components/step-nav";
import { StepSuggestions } from "#/features/resume-form/components/step-suggestions";
import { SummarySection } from "#/features/resume-form/components/summary-section";
import { useStepStatuses } from "#/features/resume-form/components/use-step-statuses";
import { WorkSection } from "#/features/resume-form/components/work-section";
import {
  withAddedSection,
  withoutSection,
} from "#/features/resume-form/optional-sections";
import {
  ADD_SECTION_STEP,
  DEFAULT_STEP,
  FORM_STEPS,
  isOptionalStep,
  shownSteps,
  STEP_TEXT,
  stepCvSection,
} from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { OptionalSectionId } from "#/features/resume/constants";
import type { Settings } from "#/features/resume/settings-schema";
import { ScrollArea } from "#/shared/components/ui/scroll-area";

const STEP_COMPONENTS = {
  personal: BasicsSection,
  summary: SummarySection,
  skills: SkillsSection,
  languages: LanguagesSection,
  work: WorkSection,
  projects: ProjectsSection,
  education: EducationSection,
  certificates: CertificatesSection,
} satisfies Record<Exclude<StepId, typeof ADD_SECTION_STEP>, unknown>;

const editorRoute = getRouteApi("/");

const StepBody = memo(function StepBody({
  step,
  form,
  onRemove,
}: {
  step: Exclude<StepId, typeof ADD_SECTION_STEP>;
  form: ResumeForm;
  onRemove: (section: OptionalSectionId) => void;
}) {
  const Step = STEP_COMPONENTS[step];
  return (
    <>
      <StepSuggestions store={form.store} step={step} />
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
}: {
  form: ResumeForm;
  settings: Settings;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
}) {
  const { step } = editorRoute.useSearch();
  const { sections, addedSections } = settings;
  const steps = shownSteps({ sections, addedSections });
  const active = steps.includes(step) ? step : (steps.at(-1) ?? DEFAULT_STEP);
  const navigate = editorRoute.useNavigate();
  const statuses = useStepStatuses(form.store);
  const meta = useStore(form.store, (state) => state.values.meta);
  const defaultTitles = cvWords(cvLanguage({ meta })).sectionTitles;
  const panelRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(active);
  const idPrefix = useId();
  const [revealers] = useState<EntryRevealers>(() => new Map());

  useEffect(() => {
    if (shownStep.current === active) {
      return;
    }
    shownStep.current = active;
    const panel = panelRef.current;
    panel
      ?.querySelector("[data-slot=scroll-area-viewport]")
      ?.scrollTo({ top: 0 });
    panel
      ?.querySelector<HTMLElement>(`[data-step-heading="${active}"]`)
      ?.focus({ preventScroll: true });
  }, [active]);

  const select = useCallback(
    (next: StepId) =>
      void navigate({
        search: (prev) => ({ ...prev, step: next }),
        replace: true,
      }),
    [navigate],
  );

  function add(section: OptionalSectionId) {
    onSettingsChange((current) => withAddedSection(current, section));
    select(section);
  }

  const remove = useCallback(
    (section: OptionalSectionId) => {
      onSettingsChange((current) => withoutSection(current, section));
      select(ADD_SECTION_STEP);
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

  return (
    <div
      ref={panelRef}
      className="@container/form flex h-full flex-col bg-background"
    >
      <EntryRevealContext value={revealers}>
        <ScrollArea className="min-h-0 flex-1">
          <ScrollAreaPrimitive.Content className="px-3 py-4 @lg/form:px-6">
            {FORM_STEPS.map((formStep) => {
              const headingId = `${idPrefix}-${formStep}`;
              return (
                <section
                  key={formStep}
                  data-step-section={formStep}
                  hidden={formStep !== active}
                  aria-labelledby={headingId}
                  className="flex flex-col gap-6 pb-6"
                >
                  <StepHeading
                    step={formStep}
                    headingId={headingId}
                    rename={renameFor(formStep)}
                  />
                  {formStep === ADD_SECTION_STEP ? (
                    <AddSectionPage
                      addedSections={settings.addedSections}
                      onAdd={add}
                    />
                  ) : (
                    <StepBody step={formStep} form={form} onRemove={remove} />
                  )}
                </section>
              );
            })}
          </ScrollAreaPrimitive.Content>
        </ScrollArea>
      </EntryRevealContext>
      <StepNav
        steps={steps}
        title={titleOf}
        active={active}
        statuses={statuses}
        finish={<DownloadPdfButton form={form} settings={settings} />}
        onSelect={select}
      />
    </div>
  );
}
