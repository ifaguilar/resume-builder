export const FONT_FAMILY = "Inter";

export const MEASURE_FONT = {
  fontFamily: FONT_FAMILY,
  fontWeight: 400,
  fontStyle: "normal",
} as const;

export const FONT_REGULAR_URL = "/fonts/Inter-Regular.ttf";
type FontFile = {
  fontWeight: number;
  fontStyle: "normal" | "italic";
  src: string;
};

export const FONT_FILES: FontFile[] = [
  { fontWeight: 400, fontStyle: "normal", src: FONT_REGULAR_URL },
  { fontWeight: 500, fontStyle: "normal", src: "/fonts/Inter-Medium.ttf" },
  { fontWeight: 600, fontStyle: "normal", src: "/fonts/Inter-SemiBold.ttf" },
  { fontWeight: 700, fontStyle: "normal", src: "/fonts/Inter-Bold.ttf" },
  { fontWeight: 400, fontStyle: "italic", src: "/fonts/Inter-Italic.ttf" },
  {
    fontWeight: 600,
    fontStyle: "italic",
    src: "/fonts/Inter-SemiBoldItalic.ttf",
  },
];

export const PDF_FONT_FEATURES = { liga: 0, clig: 0, calt: 0 };
export const MEASURE_FONT_FEATURES = {
  liga: false,
  clig: false,
  calt: false,
  kern: true,
};
