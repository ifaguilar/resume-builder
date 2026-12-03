export const DRAFT_SAVE_DEBOUNCE_MS = 500;
export const PREVIEW_DEBOUNCE_MS = 1000;
export const EDITOR_VIEWS = ["edit", "customize", "preview"] as const;
export type EditorView = (typeof EDITOR_VIEWS)[number];
export const DEFAULT_EDITOR_VIEW: EditorView = "edit";
export const PANE_SLIDE_PX = 8;
export const APP_NAME = "Resume Builder";
