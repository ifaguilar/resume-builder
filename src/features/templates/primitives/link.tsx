import { Link as PdfLink } from "@react-pdf/renderer";

import { useTw } from "#/features/templates/template-theme";

// Contact and project links show the address itself, so parsers that ignore
// link annotations still read it; a certificate's name links to a
// verification page too long to print. react-pdf underlines links by
// default; these stand alone, so they need no underline to look clickable.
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
