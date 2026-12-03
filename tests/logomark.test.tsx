import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import { Logomark } from "#/shared/components/logomark";

function renderTwice() {
  const html = renderToStaticMarkup(
    <>
      <Logomark />
      <Logomark />
    </>,
  );
  return html.split("</svg>").filter((svg) => svg.includes("<svg"));
}

function idsIn(svg: string) {
  return [...svg.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
}

function referencesIn(svg: string) {
  return [...svg.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1]);
}

it("gives each rendered logomark its own ids", () => {
  const svgs = renderTwice();
  const ids = svgs.flatMap(idsIn);

  expect(svgs).toHaveLength(2);
  expect(ids.length).toBeGreaterThan(0);
  expect(new Set(ids).size).toBe(ids.length);
});

it("only references ids inside its own svg", () => {
  for (const svg of renderTwice()) {
    const ids = new Set(idsIn(svg));
    const references = referencesIn(svg);

    expect(references.length).toBeGreaterThan(0);
    for (const reference of references) {
      expect(ids).toContain(reference);
    }
  }
});

it("uses ids that are valid in url() references", () => {
  for (const svg of renderTwice()) {
    for (const id of idsIn(svg)) {
      expect(id).toMatch(/^[A-Za-z_][\w-]*$/);
    }
  }
});
