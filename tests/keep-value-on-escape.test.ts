import { describe, expect, it, vi } from "vitest";

import { keepValueOnEscape } from "#/features/resume-form/fields/keep-value-on-escape";

function isStopped(key: string, { listOpen }: { listOpen: boolean }) {
  const preventBaseUIHandler = vi.fn<() => void>();
  keepValueOnEscape({
    key,
    currentTarget: {
      hasAttribute: (name: string) => listOpen && name === "data-popup-open",
    },
    preventBaseUIHandler,
  });
  return preventBaseUIHandler.mock.calls.length > 0;
}

describe("keepValueOnEscape", () => {
  it("stops Base UI from emptying the field while its list is closed", () => {
    expect(isStopped("Escape", { listOpen: false })).toBe(true);
  });

  it("lets Escape close an open list", () => {
    expect(isStopped("Escape", { listOpen: true })).toBe(false);
  });

  it("leaves the other keys to Base UI", () => {
    expect(isStopped("ArrowDown", { listOpen: false })).toBe(false);
  });
});
