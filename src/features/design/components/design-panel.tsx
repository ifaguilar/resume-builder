import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { useStore } from "@tanstack/react-form";
import type { Dispatch, SetStateAction } from "react";

import { AccentColorField } from "#/features/design/components/accent-color-field";
import { FontSizeField } from "#/features/design/components/font-size-field";
import { PageSizeField } from "#/features/design/components/page-size-field";
import { SectionsField } from "#/features/design/components/sections-field";
import { SpacingField } from "#/features/design/components/spacing-field";
import { TemplateField } from "#/features/design/components/template-field";
import { CvLanguageField } from "#/features/languages/components/cv-language-field";
import {
  cvLanguage,
  cvWords,
  unsupportedCvLanguage,
} from "#/features/languages/cv-language";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { ScrollArea } from "#/shared/components/ui/scroll-area";

export function DesignPanel({
  form,
  settings,
  onSettingsChange,
}: {
  form: ResumeForm;
  settings: Settings;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
}) {
  const meta = useStore(form.store, (state) => state.values.meta);
  const language = cvLanguage({ meta });

  return (
    <ScrollArea className="@container/form h-full bg-background">
      <ScrollAreaPrimitive.Content className="flex min-w-0! flex-col gap-4 py-2 @lg/form:py-4">
        <section
          data-slot="template"
          className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6"
        >
          <h3 className="text-base font-semibold">
            {m.design_template_title()}
          </h3>
          <TemplateField
            value={settings.templateId}
            onChange={(templateId) =>
              onSettingsChange((current) => ({ ...current, templateId }))
            }
          />
        </section>
        <section className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6">
          <h3 className="text-base font-semibold">
            {m.design_language_title()}
          </h3>
          <CvLanguageField
            value={language}
            unsupported={unsupportedCvLanguage({ meta })}
            onChange={(next) => form.setFieldValue("meta.language", next)}
          />
        </section>
        <section className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6">
          <h3 className="text-base font-semibold">
            {m.design_sections_title()}
          </h3>
          <SectionsField
            sections={settings.sections}
            addedSections={settings.addedSections}
            defaultTitles={cvWords(language).sectionTitles}
            onChange={(change) =>
              onSettingsChange((current) => {
                const sections = change(current.sections);
                return sections === current.sections
                  ? current
                  : { ...current, sections };
              })
            }
          />
        </section>
        <section className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6">
          <h3 className="text-base font-semibold">{m.design_color_title()}</h3>
          <AccentColorField
            value={settings.accentColor}
            defaultValue={DEFAULT_SETTINGS.accentColor}
            templateId={settings.templateId}
            onChange={(accentColor) =>
              onSettingsChange((current) =>
                current.accentColor === accentColor
                  ? current
                  : { ...current, accentColor },
              )
            }
          />
        </section>
        <section className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6">
          <h3 className="text-base font-semibold">{m.design_text_title()}</h3>
          <FontSizeField
            value={settings.fontSize}
            onChange={(fontSize) =>
              onSettingsChange((current) => ({ ...current, fontSize }))
            }
          />
          <SpacingField
            value={settings.spacing}
            onChange={(spacing) =>
              onSettingsChange((current) => ({ ...current, spacing }))
            }
          />
        </section>
        <section className="flex flex-col gap-4 px-3 py-4 @lg/form:px-6">
          <h3 className="text-base font-semibold">{m.design_page_title()}</h3>
          <PageSizeField
            value={settings.pageSize}
            onChange={(pageSize) =>
              onSettingsChange((current) => ({ ...current, pageSize }))
            }
          />
        </section>
      </ScrollAreaPrimitive.Content>
    </ScrollArea>
  );
}
