export const DRAFT_SAVE_DEBOUNCE_MS = 500;
export const PREVIEW_DEBOUNCE_MS = 1000;
// "preview" is the phone layout's preview; wider screens show it beside Edit.
export const EDITOR_VIEWS = ["edit", "customize", "preview"] as const;
export type EditorView = (typeof EDITOR_VIEWS)[number];
export const DEFAULT_EDITOR_VIEW: EditorView = "edit";
// How far a pane slides while Edit and Customize swap.
export const PANE_SLIDE_PX = 8;
// A placeholder until the project is named, so it isn't translated.
export const APP_NAME = "Resume Builder";
