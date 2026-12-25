import { describe, expect, it } from "vitest";

import { warningPlace } from "#/features/resume-form/warning-place";
import { m } from "#/paraglide/messages.js";

const message = "Fix this";
const second = m.form_warning_entry({ number: 2 });

describe("warningPlace", () => {
  it.each([
    [["work"], ""],
    [["basics"], ""],
    [["work", 1], second],
    [["work", 1, "skills", 0], `${second}, skills`],
    [["basics", "custom"], "custom"],
    [["basics", "profiles", 1, "username"], `${second}, username`],
    [["volunteer"], "volunteer"],
    [["volunteer", 1, "startDate"], `volunteer, ${second}, startDate`],
  ])("turns %j into %j", (path, place) => {
    expect(warningPlace({ path, message })).toBe(place);
  });

  it("leaves out a name the message already says", () => {
    expect(
      warningPlace({
        path: ["work", 1, "salary"],
        message: m.resume_warning_unknown_key({ key: "salary" }),
      }),
    ).toBe(second);
  });
});
