import type { ComponentType } from "react";

import type { Settings } from "#/features/resume/settings-schema";
import { DefaultTemplate } from "#/features/templates/default/default-template";
import { TemplateTheme } from "#/features/templates/template-theme";
import type { TemplateProps } from "#/features/templates/template-theme";

const TEMPLATES = {
  default: DefaultTemplate,
} satisfies Record<Settings["templateId"], ComponentType<TemplateProps>>;

export function ResumeDocument({ resume, settings }: TemplateProps) {
  const Template = TEMPLATES[settings.templateId];
  return (
    <TemplateTheme settings={settings}>
      <Template resume={resume} settings={settings} />
    </TemplateTheme>
  );
}
