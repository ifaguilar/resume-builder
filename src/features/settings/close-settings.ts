import { createContext, useContext } from "react";

export const CloseSettingsContext = createContext(() => {});

export function useCloseSettings(): () => void {
  return useContext(CloseSettingsContext);
}
