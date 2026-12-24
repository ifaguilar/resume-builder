import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { BULLET } from "#/features/templates/constants";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

export function BulletList({
  spaced = false,
  children,
}: {
  spaced?: boolean;
  children: ReactNode;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <View
      style={tw(
        cn(
          "gap-1 pl-2.5",
          spaced && "mt-1",
          spacing === "compact" && "gap-0.5",
          spacing === "compact" && spaced && "mt-0.5",
          spacing === "roomy" && "gap-1.5",
          spacing === "roomy" && spaced && "mt-1.5",
        ),
      )}
    >
      {children}
    </View>
  );
}

export function Bullet({
  marker = BULLET,
  wideMarker = false,
  children,
}: {
  marker?: string;
  wideMarker?: boolean;
  children: ReactNode;
}) {
  const tw = useTw();
  return (
    <View style={tw("flex-row")} wrap={false}>
      <Text style={tw(wideMarker ? "w-6" : "w-4")}>{marker}</Text>
      <Text style={tw("flex-1")}>{children}</Text>
    </View>
  );
}
