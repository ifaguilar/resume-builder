import { Text, View } from "@react-pdf/renderer";
import type { ReactNode } from "react";

import {
  ASIDE_SEPARATOR,
  PDF_DATE_FEATURES,
} from "#/features/templates/constants";
import { withContentKeys } from "#/features/templates/content-keys";
import { Link } from "#/features/templates/primitives/link";
import type { CertificateLine } from "#/features/templates/resume-content";
import { useSpacing, useTw } from "#/features/templates/template-theme";
import { cn } from "#/shared/lib/utils";

function CertificateRow({ line }: { line: CertificateLine }) {
  const tw = useTw();
  const { name } = line;
  return (
    <View style={tw("flex-row gap-4")}>
      <Text style={tw("flex-1")}>
        {name.href ? (
          <Link href={name.href} className="font-semibold text-foreground">
            {name.text}
          </Link>
        ) : (
          <Text style={tw("font-semibold")}>{name.text}</Text>
        )}
        {line.issuer ? (
          <Text style={tw("text-muted")}>
            {(name.text ? ASIDE_SEPARATOR : "") + line.issuer}
          </Text>
        ) : null}
      </Text>
      {line.date ? (
        <Text
          style={[tw("text-muted"), { fontFeatureSettings: PDF_DATE_FEATURES }]}
        >
          {line.date}
        </Text>
      ) : null}
    </View>
  );
}

export function CertificateLines({
  lines,
  heading,
}: {
  lines: CertificateLine[];
  heading: ReactNode;
}) {
  const tw = useTw();
  const spacing = useSpacing();
  return (
    <>
      {withContentKeys(lines).map(({ key, item }, index) => (
        <View
          key={key}
          wrap={false}
          style={
            index === 0
              ? undefined
              : tw(
                  cn(
                    "mt-1",
                    spacing === "compact" && "mt-0.5",
                    spacing === "roomy" && "mt-1.5",
                  ),
                )
          }
        >
          {index === 0 ? heading : null}
          <CertificateRow line={item} />
        </View>
      ))}
    </>
  );
}
