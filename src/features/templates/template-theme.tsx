import { createContext, use, useMemo } from "react";
import type { ReactNode } from "react";

import type { Settings } from "#/features/resume/settings-schema";
import {
  createTemplateTw,
  DEFAULT_TEMPLATE_TW,
} from "#/features/templates/design-tokens";
import type { TemplateTw } from "#/features/templates/design-tokens";

const TemplateTwContext = createContext<TemplateTw>(DEFAULT_TEMPLATE_TW);

export function TemplateTheme({
  settings,
  children,
}: {
  settings: Settings;
  children: ReactNode;
}) {
  const tw = useMemo(
    () => createTemplateTw(settings.accentColor, settings.fontSize),
    [settings.accentColor, settings.fontSize],
  );
  return <TemplateTwContext value={tw}>{children}</TemplateTwContext>;
}

export function useTw(): TemplateTw {
  return use(TemplateTwContext);
}
