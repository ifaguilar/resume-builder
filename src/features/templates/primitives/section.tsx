import { View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

export function Section({ children }: { children: ReactNode }) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <View
      style={tw(
        cn(
          "mt-3",
          spacing === "compact" && "mt-2",
          spacing === "roomy" && "mt-4",
        ),
      )}
    >
      {children}
    </View>
  );
}
