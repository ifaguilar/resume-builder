import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ScrollArea } from "#/shared/components/ui/scroll-area";

describe("scroll area", () => {
  it("contains absolutely positioned text, so it cannot stretch the page", () => {
    const html = renderToStaticMarkup(<ScrollArea>text</ScrollArea>);
    const viewport = /<div[^>]*data-slot="scroll-area-viewport"[^>]*>/.exec(
      html,
    )?.[0];
    expect(viewport).toMatch(/class="(?:[^"]* )?relative[ "]/);
  });
});
