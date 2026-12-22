import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { HEADING_LEADING } from "#/features/templates/design-tokens";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

export function SectionHeading({ title }: { title: string }) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <Text
      style={tw(
        cn(
          `mb-1 text-sm ${HEADING_LEADING} font-bold text-accent uppercase`,
          spacing === "compact" && "mb-0.5",
          spacing === "roomy" && "mb-1.5",
        ),
      )}
    >
      {title}
    </Text>
  );
}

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
