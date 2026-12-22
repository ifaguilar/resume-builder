import { Text, View } from "@react-pdf/renderer";

import type { RichBlock } from "#/features/resume/markdown-blocks";
import { NUMBER_MARKER_SUFFIX } from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import {
  Bullet,
  BulletList,
} from "#/features/templates/primitives/bullet-list";
import { FormattedText } from "#/features/templates/primitives/formatted-text";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

function Block({ block, muted }: { block: RichBlock; muted: boolean }) {
  if (block.kind === "paragraph") {
    return (
      <Text>
        <FormattedText text={block.text} muted={muted} />
      </Text>
    );
  }
  return (
    <BulletList>
      {withContentKeys(block.items).map(({ key, item }, index) => (
        <Bullet
          key={key}
          marker={
            block.kind === "numbers"
              ? `${block.start + index}${NUMBER_MARKER_SUFFIX}`
              : undefined
          }
          wideMarker={block.kind === "numbers"}
        >
          <FormattedText text={item} muted={muted} />
        </Bullet>
      ))}
    </BulletList>
  );
}

export function RichBlocks({
  blocks,
  muted = false,
}: {
  blocks: RichBlock[];
  muted?: boolean;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <View
      style={tw(
        cn(
          "gap-1",
          spacing === "compact" && "gap-0.5",
          spacing === "roomy" && "gap-1.5",
          muted && "text-muted",
        ),
      )}
    >
      {withContentKeys(blocks).map(({ key, item }) => (
        <Block key={key} block={item} muted={muted} />
      ))}
    </View>
  );
}
