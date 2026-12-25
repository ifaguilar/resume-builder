import {
  Document,
  Link,
  Page,
  renderToBuffer,
  Text,
  View,
} from "@react-pdf/renderer";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import { readLines, readPages } from "#/shared/lib/pdf-text";
import { withPdf } from "#tests/open-pdf";

const LINK = "https://linkedin.example.com/in/priya";

function render(content: ReactNode) {
  return renderToBuffer(
    <Document>
      <Page size="A4" style={{ fontSize: 10, padding: 40 }}>
        {content}
      </Page>
    </Document>,
  );
}

async function linesOf(content: ReactNode) {
  return withPdf(await render(content), readLines);
}

describe("readLines", () => {
  it("gives each line its page and its place on it", async () => {
    const { lines } = await linesOf(
      <>
        <Text>First line</Text>
        <Text>Second line</Text>
        <Text break>Next page</Text>
      </>,
    );
    expect(lines.map(({ page, text }) => [page, text])).toEqual([
      [1, "First line"],
      [1, "Second line"],
      [2, "Next page"],
    ]);
    const [first, second] = lines;
    expect(first?.box.left).toBeCloseTo(40);
    expect(first?.box.right).toBeGreaterThan(60);
    expect(first?.box.top).toBeGreaterThan(first?.box.bottom ?? 0);
    expect(second?.box.top).toBeLessThan(first?.box.top ?? 0);
  });

  it("marks a wide gap between two things on one line", async () => {
    const { lines } = await linesOf(
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text>Lumenfield Health</Text>
        <Text>Denver, CO</Text>
      </View>,
    );
    expect(lines).toHaveLength(1);
    const [{ text, gaps } = { text: "", gaps: [] }] = lines;
    expect(gaps.map((at) => text.slice(at))).toEqual(["Denver, CO"]);
  });

  it("doesn't take the stretched spaces of a line for gaps", async () => {
    const { lines } = await linesOf(
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text>Assistant</Text>
        <Text>Store</Text>
        <Text>Manager</Text>
      </View>,
    );
    expect(lines.flatMap(({ gaps }) => gaps)).toEqual([]);
  });

  it("reads the address behind a word", async () => {
    const { links } = await linesOf(<Link src={LINK}>LinkedIn</Link>);
    expect(links).toEqual([LINK]);
  });

  it("reads the same text as readPages", async () => {
    const pdf = await render(
      <>
        <Text>One</Text>
        <Text break>Two</Text>
      </>,
    );
    const { lines } = await withPdf(pdf, readLines);
    const pages = await withPdf(pdf, readPages);
    expect(pages.flatMap((page) => page.lines)).toEqual(
      lines.map(({ text }) => text),
    );
  });
});
