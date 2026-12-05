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
import { useTw } from "#/features/templates/template-theme";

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
  topMargin,
}: {
  items: Keyed<RichText>[];
  topMargin?: string;
}) {
  if (items.length === 0) {
    return null;
  }
  return (
    <BulletList topMargin={topMargin}>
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
  const [first, ...rest] = withContentKeys(highlights ?? NO_HIGHLIGHTS);

  return (
    <>
      <View wrap={false} style={heading ? undefined : tw("mt-2.5")}>
        {heading}
        <View style={tw("gap-1")}>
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
      <Bullets items={rest} topMargin="mt-1" />
    </>
  );
}
