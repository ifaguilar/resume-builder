import type { AiResume } from "#/features/ai-import/ai-resume-schema";

type Example = { cv: string; fields: Partial<AiResume> };

export const EXAMPLES: readonly Example[] = [
  {
    cv: `Mär 2021 – heute
Projektleiterin, Nordlicht Beispiel GmbH, Hamburg
• Leitete ein Team von 6 Personen
• Senkte die Kosten um 12 %`,
    fields: {
      work: [
        {
          position: "Projektleiterin",
          name: "Nordlicht Beispiel GmbH",
          type: null,
          location: "Hamburg",
          highlights: [
            "Leitete ein Team von 6 Personen",
            "Senkte die Kosten um 12 %",
          ],
          startDate: "Mär 2021",
          endDate: "heute",
        },
      ],
    },
  },
  {
    cv: `Example Foods, Leeds
Shift Manager, 04/2018 - 09/2020
Cashier (part-time), 2016 - 04/2018`,
    fields: {
      work: [
        {
          position: "Shift Manager",
          name: "Example Foods",
          type: null,
          location: "Leeds",
          highlights: [],
          startDate: "04/2018",
          endDate: "09/2020",
        },
        {
          position: "Cashier",
          name: "Example Foods",
          type: "part-time",
          location: "Leeds",
          highlights: [],
          startDate: "2016",
          endDate: "04/2018",
        },
      ],
    },
  },
  {
    cv: `Mapa de Huertos (2022)
Web para encontrar huertos urbanos.`,
    fields: {
      projects: [
        {
          name: "Mapa de Huertos",
          description: "Web para encontrar huertos urbanos.",
          highlights: [],
          keywords: [],
          url: null,
          startDate: null,
          endDate: "2022",
        },
      ],
    },
  },
  {
    cv: "2011-2014 Licence en Économie, Université Exemple de Lille",
    fields: {
      education: [
        {
          institution: "Université Exemple de Lille",
          studyType: "Licence",
          area: "Économie",
          endDate: "2014",
        },
      ],
    },
  },
  {
    cv: "Languages: Italian (B2), Polish (fluent)",
    fields: {
      languages: [
        {
          language: "Italian",
          fluency: null,
          scale: { framework: null, level: "B2" },
        },
        {
          language: "Polish",
          fluency: "fluent",
          scale: { framework: null, level: null },
        },
      ],
    },
  },
];
