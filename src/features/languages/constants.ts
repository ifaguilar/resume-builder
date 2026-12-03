import type { CvSectionId, EmploymentType } from "#/features/resume/constants";
import type { PageSize } from "#/features/resume/settings-schema";
import { baseLocale, locales } from "#/paraglide/runtime.js";
import type { Locale } from "#/paraglide/runtime.js";

export const CV_LANGUAGES = locales;
export type CvLanguage = Locale;
export const DEFAULT_CV_LANGUAGE: CvLanguage = baseLocale;

export type CvWords = {
  locale: string;
  documentWord: Record<PageSize, string>;
  sectionTitles: Record<CvSectionId, string>;
  present: string;
  careerBreak: string;
  employmentTypes: Record<EmploymentType, string>;
  degreeAreaJoiner: string;
  languagesLabel: string;
  fluencySuggestions: readonly string[];
  fluencyExample: string;
  degreeSuggestions: readonly string[];
  degreeExample: string;
};

export const CV_WORDS = {
  en: {
    locale: "en-US",
    documentWord: { LETTER: "Resume", A4: "CV" },
    sectionTitles: {
      summary: "Summary",
      skills: "Skills",
      experience: "Work Experience",
      projects: "Projects",
      education: "Education",
      certificates: "Certifications",
    },
    present: "Present",
    careerBreak: "Career break",
    employmentTypes: {
      "full-time": "Full-time",
      "part-time": "Part-time",
      contract: "Contract",
      freelance: "Freelance",
      internship: "Internship",
      temporary: "Temporary",
    },
    degreeAreaJoiner: " in ",
    languagesLabel: "Languages",
    fluencySuggestions: [
      "Elementary proficiency",
      "Limited working proficiency",
      "Professional working proficiency",
      "Full professional proficiency",
      "Native or bilingual proficiency",
    ],
    fluencyExample: "Professional working proficiency",
    degreeSuggestions: [
      "High school diploma",
      "Associate degree",
      "Bachelor's degree",
      "Master's degree",
      "MBA",
      "Doctorate (PhD)",
      "Professional certificate",
    ],
    degreeExample: "Bachelor's degree",
  },
  es: {
    locale: "es",
    documentWord: { LETTER: "CV", A4: "CV" },
    sectionTitles: {
      summary: "Perfil profesional",
      skills: "Habilidades",
      experience: "Experiencia laboral",
      projects: "Proyectos",
      education: "Formación académica",
      certificates: "Certificaciones",
    },
    present: "actualidad",
    careerBreak: "Pausa profesional",
    employmentTypes: {
      "full-time": "Tiempo completo",
      "part-time": "Medio tiempo",
      contract: "Por contrato",
      freelance: "Freelance",
      internship: "Pasantía",
      temporary: "Temporal",
    },
    degreeAreaJoiner: " en ",
    languagesLabel: "Idiomas",
    fluencySuggestions: [
      "Competencia básica",
      "Competencia básica limitada",
      "Competencia básica profesional",
      "Competencia profesional completa",
      "Competencia bilingüe o nativa",
    ],
    fluencyExample: "Competencia profesional completa",
    degreeSuggestions: [
      "Bachillerato",
      "Técnico superior",
      "Grado",
      "Licenciatura",
      "Máster",
      "MBA",
      "Doctorado",
      "Certificado profesional",
    ],
    degreeExample: "Grado",
  },
  fr: {
    locale: "fr",
    documentWord: { LETTER: "CV", A4: "CV" },
    sectionTitles: {
      summary: "Profil",
      skills: "Compétences",
      experience: "Expérience professionnelle",
      projects: "Projets",
      education: "Formation",
      certificates: "Certifications",
    },
    present: "aujourd'hui",
    careerBreak: "Pause de carrière",
    employmentTypes: {
      "full-time": "Temps plein",
      "part-time": "Temps partiel",
      contract: "Contrat",
      freelance: "Freelance",
      internship: "Stage",
      temporary: "Intérim",
    },
    degreeAreaJoiner: " en ",
    languagesLabel: "Langues",
    fluencySuggestions: [
      "Notions",
      "Intermédiaire",
      "Courant",
      "Bilingue",
      "Langue maternelle",
    ],
    fluencyExample: "Courant",
    degreeSuggestions: [
      "Baccalauréat",
      "BTS",
      "BUT",
      "Licence",
      "Master",
      "MBA",
      "Doctorat",
      "Certificat professionnel",
    ],
    degreeExample: "Licence",
  },
  de: {
    locale: "de",
    documentWord: { LETTER: "Lebenslauf", A4: "Lebenslauf" },
    sectionTitles: {
      summary: "Profil",
      skills: "Kenntnisse",
      experience: "Berufserfahrung",
      projects: "Projekte",
      education: "Ausbildung",
      certificates: "Zertifikate",
    },
    present: "heute",
    careerBreak: "Berufliche Auszeit",
    employmentTypes: {
      "full-time": "Vollzeit",
      "part-time": "Teilzeit",
      contract: "Projektvertrag",
      freelance: "Freiberuflich",
      internship: "Praktikum",
      temporary: "Befristet",
    },
    degreeAreaJoiner: " in ",
    languagesLabel: "Sprachen",
    fluencySuggestions: [
      "Grundkenntnisse",
      "Gute Kenntnisse",
      "Fließend",
      "Verhandlungssicher",
      "Muttersprache",
    ],
    fluencyExample: "Fließend",
    degreeSuggestions: [
      "Abitur",
      "Berufsausbildung",
      "Bachelor",
      "Master",
      "MBA",
      "Promotion",
      "Zertifikat",
    ],
    degreeExample: "Bachelor",
  },
} as const satisfies Record<CvLanguage, CvWords>;

export const NO_CV_LANGUAGE = "";

export const CV_LANGUAGE_SAMPLE_START = "2023-09";
export const CV_LANGUAGE_SAMPLE_SEPARATOR = " · ";
