import { afterEach, describe, expect, it } from "vitest";

import { ensureTemporal } from "#/shared/lib/temporal";

const nativeTemporal = globalThis.Temporal;
const nativeDateTimeFormat = Intl.DateTimeFormat;

afterEach(() => {
  Object.defineProperty(globalThis, "Temporal", {
    value: nativeTemporal,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(Intl, "DateTimeFormat", {
    value: nativeDateTimeFormat,
    configurable: true,
    writable: true,
  });
});

describe("ensureTemporal", () => {
  it("keeps the native Temporal when there is one", async () => {
    await ensureTemporal();
    expect(globalThis.Temporal).toBe(nativeTemporal);
  });

  it("installs the polyfill when Temporal is missing", async () => {
    Reflect.deleteProperty(globalThis, "Temporal");
    expect("Temporal" in globalThis).toBe(false);

    await ensureTemporal();

    expect(globalThis.Temporal).not.toBe(nativeTemporal);
    expect(
      Temporal.PlainDate.from({ year: 2026, month: 2, day: 28 }).toString(),
    ).toBe("2026-02-28");
  });
});
