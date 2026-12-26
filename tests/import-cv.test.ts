import { Document, Page, renderToBuffer, Text } from "@react-pdf/renderer";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createElement } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { z } from "zod";

import { aiResumeSchema } from "#/features/ai-import/ai-resume-schema";
import { MAX_PDF_BYTES, MAX_PDF_PAGES } from "#/features/ai-import/constants";
import { importCv } from "#/features/ai-import/import-cv";
import { INSTRUCTIONS } from "#/features/ai-import/instructions";
import { CLAUDE } from "#/features/ai/providers/claude";
import type { AiProvider } from "#/features/ai/providers/provider";
import { answerWith, answerWithJob } from "#tests/ai-answer";
import { FAKED_AI } from "#tests/faked-ai";
import { childrenOf } from "#tests/schema-node";
import type { SchemaNode } from "#tests/schema-node";

vi.mock("#/shared/lib/pdfjs", () => ({
  loadDocument: (data: Uint8Array) => Promise.resolve(getDocument({ data })),
}));

const KEY = "made-up-key-123";
const CV_LINES = [
  "Developer, Acme",
  "March 2021 - Present",
  "Cut load time by 40%",
];

const fetchMock = vi.fn<typeof fetch>();

async function pdfWith(
  lines: string[],
  { pages = 1, ...options }: { pages?: number; userPassword?: string } = {},
): Promise<Blob> {
  const page = lines.map((line) => createElement(Text, { key: line }, line));
  const buffer = await renderToBuffer(
    createElement(
      Document,
      options,
      Array.from({ length: pages }, (_, index) =>
        createElement(Page, { key: index }, page),
      ),
    ),
  );
  return new Blob([new Uint8Array(buffer)]);
}

function halfOf(file: Blob): Blob {
  return file.slice(0, file.size / 2);
}

function importWith(
  file: Blob,
  provider: AiProvider = CLAUDE,
  signal = new AbortController().signal,
) {
  vi.stubGlobal("fetch", fetchMock);
  return importCv(file, { provider, key: KEY }, signal);
}

function descriptionsIn(node: SchemaNode): string[] {
  return [
    ...(node.description === undefined ? [] : [node.description]),
    ...childrenOf(node).flatMap(descriptionsIn),
  ];
}

beforeEach(() => {
  fetchMock.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it.each(FAKED_AI)(
  "$provider.name: a PDF becomes a checked CV",
  async ({ provider, url, keyHeader, reply }) => {
    const file = await pdfWith(CV_LINES);
    const answer = answerWithJob({
      startDate: "March 2021",
      endDate: "Present",
      highlights: ["Cut load time by 45%"],
    });
    fetchMock.mockResolvedValue(Response.json(reply(JSON.stringify(answer))));

    const result = await importWith(file, provider);

    expect(result).toMatchObject({
      ok: true,
      resume: { work: [{ name: "Acme", startDate: "2021-03" }] },
      pdf: { lines: CV_LINES.map((text) => ({ text })) },
    });
    const checks = result.ok ? result.facts.checks : [];
    expect(checks.filter(({ reason }) => reason !== undefined)).toEqual([
      {
        path: ["work", 0, "highlights", 0],
        value: "Cut load time by 45%",
        reason: "reworded",
        line: 2,
      },
    ]);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [address, init] = fetchMock.mock.calls[0] ?? [];
    const headers = new Headers(init?.headers);
    const body = z.string().parse(init?.body);
    const sent = z.record(z.string(), z.unknown()).parse(JSON.parse(body));
    expect(address).toBe(url);
    expect(headers.get(keyHeader)).toContain(KEY);
    headers.delete(keyHeader);
    expect(JSON.stringify([...headers])).not.toContain(KEY);
    expect(body).not.toContain(KEY);
    expect(init).toMatchObject({ credentials: "omit", redirect: "error" });
    expect(body).toContain(
      Buffer.from(await file.arrayBuffer()).toString("base64"),
    );
    expect(body).toContain(JSON.stringify(INSTRUCTIONS).slice(1, -1));
    for (const field of Object.keys(aiResumeSchema.shape)) {
      expect(body).toContain(`"${field}":{"type":`);
    }
    const descriptions = descriptionsIn(z.toJSONSchema(aiResumeSchema));
    expect(descriptions.length).toBeGreaterThan(0);
    for (const description of descriptions) {
      expect(body).toContain(JSON.stringify(description));
    }
    expect(sent).not.toHaveProperty("tools");
    expect(sent.model).toBe(provider.model);
    expect(sent.store).toBe(provider.id === "claude" ? undefined : false);
  },
);

it("sends Gemini the words of the PDF too, not only its pictures", async () => {
  const gemini = FAKED_AI[1];
  fetchMock.mockResolvedValue(
    Response.json(gemini.reply(JSON.stringify(answerWithJob({})))),
  );
  await importWith(await pdfWith(CV_LINES), gemini.provider);
  expect(fetchMock.mock.calls[0]?.[1]?.body).toContain(
    '"content_layers":["page_image","page_text"]',
  );
});

it("asks to check every value of a PDF without text", async () => {
  fetchMock.mockResolvedValue(
    Response.json(FAKED_AI[0].reply(JSON.stringify(answerWithJob({})))),
  );
  const result = await importWith(await pdfWith([]));
  const reasons = result.ok ? result.facts.checks.map((c) => c.reason) : [];
  expect(reasons).toEqual(["noText", "noText"]);
});

it("says so when the PDF holds nothing for a CV", async () => {
  fetchMock.mockResolvedValue(
    Response.json(FAKED_AI[0].reply(JSON.stringify(answerWith({})))),
  );
  await expect(importWith(await pdfWith(["Invoice 12"]))).resolves.toEqual({
    ok: false,
    problem: "nothingFound",
  });
});

it.each([
  [
    "with a password",
    () => pdfWith(CV_LINES, { userPassword: "x" }),
    "password",
  ],
  ["cut in half", async () => halfOf(await pdfWith(CV_LINES)), "broken"],
  ["with nothing in it", () => new Blob([]), "broken"],
  ["that isn't a PDF", () => new Blob(["Ana Torres"]), "broken"],
  [
    "with too many pages",
    () => pdfWith(CV_LINES, { pages: MAX_PDF_PAGES + 1 }),
    "tooManyPages",
  ],
  [
    "that is too large",
    () => new Blob([new Uint8Array(MAX_PDF_BYTES + 1)]),
    "tooLarge",
  ],
])("a file %s is never sent", async (_name, file, problem) => {
  await expect(importWith(await file())).resolves.toEqual({
    ok: false,
    problem,
  });
  expect(fetchMock).not.toHaveBeenCalled();
});

it("sends nothing when the visitor cancels while the PDF opens", async () => {
  const visitor = new AbortController();
  const file = await pdfWith(CV_LINES);
  const result = importWith(file, CLAUDE, visitor.signal);
  visitor.abort();
  await expect(result).resolves.toEqual({ ok: false, problem: "cancelled" });
  expect(fetchMock).not.toHaveBeenCalled();
});
