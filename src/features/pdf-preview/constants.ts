// Waits for a panel drag to settle before redrawing the pages at the new width.
export const PAGE_REDRAW_DEBOUNCE_MS = 150;
// Visibility is tracked in tenths of a page.
export const PAGE_VISIBILITY_STEPS = 10;
const CSS_PX_PER_INCH = 96;
const PT_PER_INCH = 72;
// A page drawn at this scale shows at its real size, the most the preview
// ever shows.
export const CSS_PX_PER_PT = CSS_PX_PER_INCH / PT_PER_INCH;
// pdf.js's text layer sizes and places its text from this CSS variable.
export const TEXT_SCALE_PROPERTY = "--total-scale-factor";
export const REAL_SIZE_PERCENT = 100;
