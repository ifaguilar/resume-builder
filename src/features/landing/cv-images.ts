import { CV_IMAGE_WIDTHS } from "#/features/landing/constants";

const CV_FILES = import.meta.glob<string>("./images/cv-*.webp", {
  eager: true,
  import: "default",
});

export type CvImageName =
  | "cv-en"
  | "cv-en-classic"
  | "cv-es"
  | "cv-fr"
  | "cv-de"
  | "cv-es-teal"
  | "cv-es-teal-a4";

function cvUrl(name: CvImageName, width: number): string {
  return CV_FILES[`./images/${name}-${width}.webp`] ?? "";
}

export function cvImage(name: CvImageName): { src: string; srcSet: string } {
  return {
    src: cvUrl(name, Math.max(...CV_IMAGE_WIDTHS)),
    srcSet: CV_IMAGE_WIDTHS.map(
      (width) => `${cvUrl(name, width)} ${width}w`,
    ).join(", "),
  };
}
