import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { useTw } from "#/features/templates/template-theme";

export function SectionHeading({ title }: { title: string }) {
  const tw = useTw();
  return (
    <Text
      style={tw(
        "mb-1.5 text-sm leading-normal font-bold text-accent uppercase",
      )}
    >
      {title}
    </Text>
  );
}

// The heading goes in one wrap={false} group with the first block after it, so
// it never ends a page. Every group must be a direct child of the Section, and
// the Section of the Page: react-pdf keeps a group that does not fit on the
// page when the View holding it is the first child of another View, squeezing
// its lines together and adding an empty page.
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
