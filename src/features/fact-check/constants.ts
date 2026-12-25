export const LINE_BREAK = "\n";
export const WIDE_GAP = "\t";
export const MINUS = "-";

export const KEPT_CHARACTER = /[\p{L}\p{N}\p{Sc}+%#&<>=~]/u;
export const DIGIT = /\p{Nd}/u;
export const LETTER = /\p{L}/u;
export const DASH = /[\p{Pd}\u2212]/u;
export const DIGIT_SEPARATOR = /[.,:/]/;
export const VISIBLE = /[^\p{M}\p{Cf}]/u;

export const SHORT_WORD_LENGTH = 3;
export const SIMILAR_SHARE = 0.5;
export const WORD = /[\p{L}\p{N}]+/gu;
export const SENTENCE_BREAK = /(?<=[.;!?])\s+/;

export const JOINERS: ReadonlySet<string> = new Set(
  "at in of for and with en de del y e chez a et du des dans avec bei im für und mit zu von".split(
    " ",
  ),
);

export const RANGE_WORDS =
  "to|until|till|a|al|hasta|à|au|jusqu['’]à|jusqu['’]en|bis";
export const SINCE_WORDS = "since|from|desde|depuis|seit|ab";
export const PRESENT_WORDS =
  "present|current|now|today|ongoing|actualidad|actual|presente|hoy|aujourd['’]hui|ce jour|actuel|heute|jetzt|laufend|dato";
export const EXTRA_MONTH_NAMES: Record<string, number> = {
  sept: 9,
  set: 9,
  mrz: 3,
  janner: 1,
};

export const COUNTRY_ALIASES: Partial<Record<string, readonly string[]>> = {
  US: ["USA", "United States of America", "EE. UU.", "EEUU", "États-Unis"],
  GB: ["UK", "Great Britain", "England", "Scotland", "Wales"],
  NL: ["The Netherlands", "Holland"],
};

export const SECTION_TITLES = [
  "About",
  "About me",
  "Awards",
  "Certificates",
  "Contact",
  "Courses",
  "Education",
  "Employment",
  "Employment history",
  "Experience",
  "Interests",
  "Key skills",
  "Licences",
  "Licenses",
  "Objective",
  "Personal statement",
  "Professional experience",
  "Profile",
  "Professional summary",
  "Qualifications",
  "References",
  "Technical skills",
  "Volunteering",
  "Work history",
  "Contacto",
  "Competencias",
  "Cursos",
  "Educación",
  "Experiencia",
  "Experiencia profesional",
  "Formación",
  "Intereses",
  "Perfil",
  "Referencias",
  "Resumen",
  "Sobre mí",
  "Voluntariado",
  "À propos",
  "Centres d'intérêt",
  "Diplômes",
  "Expérience",
  "Expériences professionnelles",
  "Formations",
  "Loisirs",
  "Références",
  "Beruflicher Werdegang",
  "Bildungsweg",
  "Ehrenamt",
  "Erfahrung",
  "Fähigkeiten",
  "Interessen",
  "Kontakt",
  "Kurzprofil",
  "Referenzen",
  "Über mich",
  "Weiterbildung",
  "Werdegang",
];
