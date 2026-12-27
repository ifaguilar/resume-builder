import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { useSelector } from "@tanstack/react-form";
import type { ComponentProps, Dispatch, SetStateAction } from "react";

import { AccentColorField } from "#/features/design/components/accent-color-field";
import { FontSizeField } from "#/features/design/components/font-size-field";
import { PageSizeField } from "#/features/design/components/page-size-field";
import { SectionsField } from "#/features/design/components/sections-field";
import { SpacingField } from "#/features/design/components/spacing-field";
import { TemplateField } from "#/features/design/components/template-field";
import { cvLanguage, cvWords } from "#/features/languages/cv-language";
import type { ResumeForm } from "#/features/resume-form/use-resume-form";
import type { Settings } from "#/features/resume/settings-schema";
import { m } from "#/paraglide/messages.js";
import { ScrollArea } from "#/shared/components/ui/scroll-area";

function PanelSection({
  title,
  children,
  ...props
}: ComponentProps<"section"> & { title: string }) {
  return (
    <section className="flex flex-col gap-4 px-4 py-4 @lg/form:px-6" {...props}>
      <h3 className="text-base font-semibold">{title}</h3>
      {children}
    </section>
  );
}

export function DesignPanel({
  form,
  settings,
  onSettingsChange,
}: {
  form: ResumeForm;
  settings: Settings;
  onSettingsChange: Dispatch<SetStateAction<Settings>>;
}) {
  const meta = useSelector(form.store, (state) => state.values.meta);
  const language = cvLanguage({ meta });

  return (
    <ScrollArea className="@container/form min-h-0 flex-1 bg-panel">
      <ScrollAreaPrimitive.Content className="flex min-w-0! flex-col gap-4 py-2 @lg/form:py-4">
        <PanelSection data-slot="template" title={m.design_template_title()}>
          <TemplateField
            value={settings.templateId}
            onChange={(templateId) =>
              onSettingsChange((current) => ({ ...current, templateId }))
            }
          />
        </PanelSection>
        <PanelSection title={m.design_sections_title()}>
          <SectionsField
            sections={settings.sections}
            titles={cvWords(language).sectionTitles}
            addedSections={settings.addedSections}
            onChange={(change) =>
              onSettingsChange((current) => {
                const sections = change(current.sections);
                return sections === current.sections
                  ? current
                  : { ...current, sections };
              })
            }
          />
        </PanelSection>
        <PanelSection title={m.design_color_title()}>
          <AccentColorField
            value={settings.accentColor}
            templateId={settings.templateId}
            onChange={(accentColor) =>
              onSettingsChange((current) =>
                current.accentColor === accentColor
                  ? current
                  : { ...current, accentColor },
              )
            }
          />
        </PanelSection>
        <PanelSection title={m.design_text_title()}>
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
        </PanelSection>
        <PanelSection title={m.design_page_title()}>
          <PageSizeField
            value={settings.pageSize}
            onChange={(pageSize) =>
              onSettingsChange((current) => ({ ...current, pageSize }))
            }
          />
        </PanelSection>
      </ScrollAreaPrimitive.Content>
    </ScrollArea>
  );
}
