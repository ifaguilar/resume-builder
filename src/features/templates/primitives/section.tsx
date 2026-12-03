import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { HEADING_LEADING } from "#/features/templates/design-tokens";
import { useTw } from "#/features/templates/template-theme";

export function SectionHeading({ title }: { title: string }) {
  const tw = useTw();
  return (
    <Text
      style={tw(
        `mb-1 text-sm ${HEADING_LEADING} font-bold text-accent uppercase`,
      )}
    >
      {title}
    </Text>
  );
}

export function Section({
  topMargin,
  children,
}: {
  topMargin: string;
  children: ReactNode;
}) {
  const tw = useTw();
  return <View style={tw(topMargin)}>{children}</View>;
}
