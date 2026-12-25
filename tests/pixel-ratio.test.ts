import { afterEach, expect, it, vi } from "vitest";

import {
  getPixelRatio,
  subscribeToPixelRatio,
} from "#/features/pdf-preview/use-pixel-ratio";

function queryOf(ratio: number) {
  return `(resolution: ${ratio}dppx)`;
}

function stubScreen(initial: number) {
  const lists = new Map<string, EventTarget>();
  const screen = { devicePixelRatio: initial };
  vi.stubGlobal("window", screen);
  vi.stubGlobal("matchMedia", (query: string) => {
    const list = lists.get(query) ?? new EventTarget();
    lists.set(query, list);
    return list;
  });
  return function moveTo(ratio: number) {
    const left = queryOf(screen.devicePixelRatio);
    screen.devicePixelRatio = ratio;
    lists.get(left)?.dispatchEvent(new Event("change"));
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

it("follows every change of the pixel ratio until it is unsubscribed", () => {
  const moveTo = stubScreen(1);
  const seen: number[] = [];
  const unsubscribe = subscribeToPixelRatio(() => seen.push(getPixelRatio()));

  moveTo(2);
  moveTo(1.25);
  expect(seen).toEqual([2, 1.25]);

  unsubscribe();
  moveTo(3);
  expect(seen).toEqual([2, 1.25]);
});
