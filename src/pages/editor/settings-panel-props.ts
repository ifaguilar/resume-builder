import type { ReactNode } from "react";

export type SettingsPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  finalFocus: () => boolean;
  extra: ReactNode;
};
