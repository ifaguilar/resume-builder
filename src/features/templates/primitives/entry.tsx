import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import type { RichBlock } from "#/features/resume/markdown-blocks";
import type { RichText } from "#/features/resume/rich-text";
import { PDF_DATE_FEATURES } from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import type { Keyed } from "#/features/templates/content-keys";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
import { FormattedText } from "#/features/templates/primitives/formatted-text";
import { RichBlocks } from "#/features/templates/primitives/rich-blocks";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

const NO_HIGHLIGHTS: RichText[] = [];

function Row({ left, right }: { left: ReactNode; right: ReactNode }) {
  const tw = useTw();
  if (!left && !right) {
    return null;
  }
  return (
    <View style={tw("flex-row gap-4")}>
      <View style={tw("flex-1")}>{left}</View>
      {right}
    </View>
  );
}

function Bullets({
  items,
  spaced,
}: {
  items: Keyed<RichText>[];
  spaced?: boolean;
}) {
  if (items.length === 0) {
    return null;
  }
  return (
    <BulletList spaced={spaced}>
      {items.map(({ key, item }) => (
        <Bullet key={key}>
          <FormattedText text={item} />
        </Bullet>
      ))}
    </BulletList>
  );
}

export function Entry({
  title,
  date,
  subtitle,
  details,
  aside,
  highlights,
  heading,
}: {
  heading?: ReactNode;
  title: string;
  date: string;
  subtitle: RichText;
  details?: RichBlock[];
  aside?: ReactNode;
  highlights?: RichText[];
}) {
  const tw = useTw();
  const spacing = useSpacing();
  const [first, ...rest] = withContentKeys(highlights ?? NO_HIGHLIGHTS);

  return (
    <>
      <View
        wrap={false}
        style={
          heading
            ? undefined
            : tw(
                cn(
                  "mt-2.5",
                  spacing === "compact" && "mt-1.5",
                  spacing === "roomy" && "mt-3.5",
                ),
              )
        }
      >
        {heading}
        <View
          style={tw(
            cn(
              "gap-1",
              spacing === "compact" && "gap-0.5",
              spacing === "roomy" && "gap-1.5",
            ),
          )}
        >
          <View>
            <Row
              left={
                title ? <Text style={tw("font-semibold")}>{title}</Text> : null
              }
              right={
                date ? (
                  <Text
                    style={[
                      tw("text-muted"),
                      { fontFeatureSettings: PDF_DATE_FEATURES },
                    ]}
                  >
                    {date}
                  </Text>
                ) : null
              }
            />
            <Row
              left={
                subtitle.length > 0 ? (
                  <Text style={tw("text-muted")}>
                    <FormattedText text={subtitle} muted />
                  </Text>
                ) : null
              }
              right={aside}
            />
          </View>
          {details && details.length > 0 ? (
            <RichBlocks blocks={details} muted />
          ) : null}
          <Bullets items={first === undefined ? [] : [first]} />
        </View>
      </View>
      <Bullets items={rest} spaced />
    </>
  );
}
