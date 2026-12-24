import { m } from "#/paraglide/messages.js";

export const AI_SETUP_PATH = "/editor/ai";

export const DRAFT_SAVE_DEBOUNCE_MS = 500;
export const EDITOR_VIEWS = ["edit", "customize", "preview"] as const;
export type EditorView = (typeof EDITOR_VIEWS)[number];
export const DEFAULT_EDITOR_VIEW: EditorView = "edit";
export const PANE_SLIDE_PX = 8;
export const DESKTOP_QUERY = "(min-width: 64rem)";
export const WIDE_BAR_QUERY = "(min-width: 40rem)";

export type Replacement = "import" | "new" | "sample";
export const REPLACEMENT_MESSAGES = {
  import: m.import_json_done,
  new: m.editor_new_blank_done,
  sample: m.editor_new_sample_done,
} as const satisfies Record<Replacement, () => string>;
