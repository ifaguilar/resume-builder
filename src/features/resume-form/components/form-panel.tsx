import { useStore } from "@tanstack/react-form";
import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useId, useMemo, useRef } from "react";
import type { Dispatch, SetStateAction } from "react";

import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import { AddSectionPage } from "#/features/resume-form/components/add-section-page";
import { BasicsSection } from "#/features/resume-form/components/basics-section";
import { CertificatesSection } from "#/features/resume-form/components/certificates-section";
import { EducationSection } from "#/features/resume-form/components/education-section";
import { LanguagesSection } from "#/features/resume-form/components/languages-section";
import { ProjectsSection } from "#/features/resume-form/components/projects-section";
import { RemoveSectionButton } from "#/features/resume-form/components/remove-section-button";
import { SkillsSection } from "#/features/resume-form/components/skills-section";
import { StepFooter } from "#/features/resume-form/components/step-footer";
import { StepHeading } from "#/features/resume-form/components/step-heading";
import { StepSelector } from "#/features/resume-form/components/step-selector";
import { SummarySection } from "#/features/resume-form/components/summary-section";
import { useStepStatuses } from "#/features/resume-form/components/use-step-statuses";
import { WorkSection } from "#/features/resume-form/components/work-section";
import {
  withAddedSection,
  withoutSection,
} from "#/features/resume-form/optional-sections";
import {
  ADD_SECTION_STEP,
  FORM_STEPS,
  isOptionalStep,
  shownSteps,
} from "#/features/resume-form/steps";
import type { StepId } from "#/features/resume-form/steps";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { OptionalSectionId } from "#/features/resume/constants";
import type { Settings } from "#/features/resume/settings-schema";
import { LiveAnnouncer } from "#/shared/components/live-announcer";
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

function StepBody({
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
      <Step form={form} />
      {isOptionalStep(step) ? (
        <RemoveSectionButton form={form} section={step} onRemove={onRemove} />
      ) : null}
    </>
  );
}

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
  const steps = useMemo(
    () => shownSteps(settings.addedSections),
    [settings.addedSections],
  );
  // A link to a section that isn't added opens the page that adds it.
  const active = steps.includes(step) ? step : ADD_SECTION_STEP;
  const navigate = editorRoute.useNavigate();
  const statuses = useStepStatuses(form.store);
  const meta = useStore(form.store, (state) => state.values.meta);
  const defaultTitles = cvWords(cvLanguage({ meta })).sectionTitles;
  const panelRef = useRef<HTMLDivElement>(null);
  const shownStep = useRef(active);
  const idPrefix = useId();

  // Like a page change: start at the top and move focus to the new heading.
  // Not on load, where focus belongs to the page.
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

  function select(next: StepId) {
    void navigate({
      search: (prev) => ({ ...prev, step: next }),
      replace: true,
    });
  }

  function add(section: OptionalSectionId) {
    onSettingsChange((current) => withAddedSection(current, section));
    select(section);
  }

  function remove(section: OptionalSectionId) {
    onSettingsChange((current) => withoutSection(current, section));
    select(ADD_SECTION_STEP);
  }

  return (
    <LiveAnnouncer>
      {/* A container query can't style its own element, and the padding
          below depends on the width. */}
      <div
        ref={panelRef}
        className="@container/form flex h-full flex-col bg-background"
      >
        <StepSelector
          steps={steps}
          active={active}
          statuses={statuses}
          onSelect={select}
        />
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-2 @lg/form:p-4">
            {/* Every step stays mounted: TanStack Form clears the warnings of
                a field that unmounts. */}
            {FORM_STEPS.map((formStep) => {
              const headingId = `${idPrefix}-${formStep}`;
              return (
                <section
                  key={formStep}
                  hidden={formStep !== active}
                  aria-labelledby={headingId}
                  className="flex flex-col gap-6 px-1 pb-6 @lg/form:px-3"
                >
                  <StepHeading
                    step={formStep}
                    headingId={headingId}
                    settings={settings}
                    defaultTitles={defaultTitles}
                    onSettingsChange={onSettingsChange}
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
          </div>
        </ScrollArea>
        <StepFooter steps={steps} active={active} onSelect={select} />
      </div>
    </LiveAnnouncer>
  );
}
