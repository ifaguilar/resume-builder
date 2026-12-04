import { Link as PdfLink } from "@react-pdf/renderer";

import { useTw } from "#/features/templates/template-theme";

export function Link({
  href,
  className = "text-muted",
  children,
}: {
  href: string;
  className?: string;
  children: string;
}) {
  const tw = useTw();
  return (
    <PdfLink src={href} style={tw(`${className} no-underline`)}>
      {children}
    </PdfLink>
  );
}
