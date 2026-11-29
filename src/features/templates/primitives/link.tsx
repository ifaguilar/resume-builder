import { Link as PdfLink } from "@react-pdf/renderer";

import { useTw } from "#/features/templates/template-theme";

// The visible text is the address itself, so parsers that ignore link
// annotations still read it. react-pdf underlines links by default; these
// stand alone, so they need no underline to look clickable.
export function Link({ href, children }: { href: string; children: string }) {
  const tw = useTw();
  return (
    <PdfLink src={href} style={tw("text-muted no-underline")}>
      {children}
    </PdfLink>
  );
}
