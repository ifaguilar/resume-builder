import type { ComponentType } from "react";

import type { TemplateId } from "#/features/resume/settings-schema";
import { ClassicTemplate } from "#/features/templates/classic/classic-template";
import { DefaultTemplate } from "#/features/templates/default/default-template";
import { TemplateTheme } from "#/features/templates/template-theme";
import type { TemplateProps } from "#/features/templates/template-theme";

const TEMPLATES = {
  default: DefaultTemplate,
  classic: ClassicTemplate,
} satisfies Record<TemplateId, ComponentType<TemplateProps>>;

export function ResumeDocument({ resume, settings }: TemplateProps) {
  const Template = TEMPLATES[settings.templateId];
  return (
    <TemplateTheme settings={settings}>
      <Template resume={resume} settings={settings} />
    </TemplateTheme>
  );
}
