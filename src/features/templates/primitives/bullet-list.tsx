import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import { BULLET } from "#/features/templates/constants";
import { useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

export function BulletList({
  topMargin,
  children,
}: {
  topMargin?: string;
  children: ReactNode;
}) {
  const tw = useTw();
  return <View style={tw(cn("gap-1 pl-2.5", topMargin))}>{children}</View>;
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
