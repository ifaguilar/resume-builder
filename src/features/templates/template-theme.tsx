import { createContext, use, useMemo } from "react";
import type { ReactNode } from "react";

import { DEFAULT_SPACING } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import type { Settings, Spacing } from "#/features/resume/settings-schema";
import {
  createTemplateTw,
  DEFAULT_TEMPLATE_TW,
} from "#/features/templates/design-tokens";
import type { TemplateTw } from "#/features/templates/design-tokens";

export type TemplateProps = { resume: Resume; settings: Settings };

const TemplateTwContext = createContext<TemplateTw>(DEFAULT_TEMPLATE_TW);
const SpacingContext = createContext<Spacing>(DEFAULT_SPACING);
export const LineWidthContext = createContext<number | undefined>(undefined);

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
  return (
    <TemplateTwContext value={tw}>
      <SpacingContext value={settings.spacing}>{children}</SpacingContext>
    </TemplateTwContext>
  );
}

export function useTw(): TemplateTw {
  return use(TemplateTwContext);
}

export function useSpacing(): Spacing {
  return use(SpacingContext);
}

export function useLineWidth(): number | undefined {
  return use(LineWidthContext);
}
