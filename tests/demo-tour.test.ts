import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { markTourSeen, tourSeen } from "#/features/demo/tour-seen";
import { dimPath, litBox } from "#/features/demo/tour-shape";
import { TOUR_STEP_IDS, tourSteps } from "#/features/demo/tour-steps";
import { EDITOR_VIEWS } from "#/features/editor/constants";
import { FORM_STEPS } from "#/features/resume-form/steps";
import {
  DRAFT_BACKUP_STORAGE_KEY,
  DRAFT_STORAGE_KEY,
} from "#/features/storage/constants";

const REAL_STORE = {
  [DRAFT_STORAGE_KEY]: "{unreadable real draft",
  [DRAFT_BACKUP_STORAGE_KEY]: "older real draft",
};
const SIZE = { width: 400, height: 300 };
const PADDING = 6;
const RADIUS = 4;

function stubStorage(
  name: "localStorage" | "sessionStorage",
  items: Record<string, string>,
) {
  const store = new Map(Object.entries(items));
  vi.stubGlobal(name, {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
  return store;
}

function blocked(): never {
  throw new DOMException("blocked", "SecurityError");
}

function viewOf(desktop: boolean, id: string) {
  return tourSteps(desktop).find((step) => step.id === id)?.view;
}

describe.each([
  ["desktop", true],
  ["phone", false],
])("tour steps on %s", (_, desktop) => {
  it("shows every step in order", () => {
    expect(tourSteps(desktop).map(({ id }) => id)).toEqual(TOUR_STEP_IDS);
  });

  it("opens views and form steps that exist", () => {
    for (const { view, step } of tourSteps(desktop)) {
      expect(EDITOR_VIEWS).toContain(view);
      expect(FORM_STEPS).toContain(step);
    }
  });

  it("opens Customize for its step", () => {
    expect(viewOf(desktop, "customize")).toBe("customize");
  });
});

describe("tour steps", () => {
  it("opens the Preview tab only where the preview has its own tab", () => {
    expect(viewOf(false, "preview")).toBe("preview");
    expect(viewOf(true, "preview")).toBe("edit");
  });
});

describe("litBox", () => {
  it("adds the padding on every side", () => {
    expect(
      litBox({ left: 50, top: 60, right: 150, bottom: 90 }, PADDING, SIZE),
    ).toEqual({ left: 44, top: 54, right: 156, bottom: 96 });
  });

  it("stays inside the window", () => {
    expect(
      litBox({ left: 2, top: -40, right: 398, bottom: 900 }, PADDING, SIZE),
    ).toEqual({ left: 0, top: 0, right: 400, bottom: 300 });
  });
});

describe("dimPath", () => {
  const field = { left: 10, top: 20, right: 110, bottom: 60 };
  const preview = { left: 200, top: 0, right: 400, bottom: 300 };

  const outer = "M0 0H400V300H0Z";
  const fieldHole =
    "M14 20H106a4 4 0 0 1 4 4V56a4 4 0 0 1 -4 4H14a4 4 0 0 1 -4 -4V24a4 4 0 0 1 4 -4Z";
  const previewHole =
    "M204 0H396a4 4 0 0 1 4 4V296a4 4 0 0 1 -4 4H204a4 4 0 0 1 -4 -4V4a4 4 0 0 1 4 -4Z";

  it("covers the window and leaves out the lit area", () => {
    expect(dimPath([field], RADIUS, SIZE)).toBe(outer + fieldHole);
  });

  it("leaves out two areas", () => {
    expect(dimPath([field, preview], RADIUS, SIZE)).toBe(
      outer + fieldHole + previewHole,
    );
  });
});

describe("tour seen", () => {
  let local: Map<string, string>;

  beforeEach(() => {
    local = stubStorage("localStorage", REAL_STORE);
    stubStorage("sessionStorage", {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is remembered once marked", () => {
    expect(tourSeen()).toBe(false);
    markTourSeen();
    expect(tourSeen()).toBe(true);
  });

  it("never changes the real draft or its backup", () => {
    tourSeen();
    markTourSeen();
    expect(Object.fromEntries(local)).toEqual(REAL_STORE);
  });

  it("counts as not seen when storage is blocked", () => {
    vi.stubGlobal("sessionStorage", { getItem: blocked, setItem: blocked });
    expect(markTourSeen).not.toThrow();
    expect(tourSeen()).toBe(false);
  });
});
